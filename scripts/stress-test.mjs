import { spawn } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const PORT = 3006;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const rootDir = path.join(import.meta.dirname, '..');
const dataDir = path.join(rootDir, 'data');

const protectedFiles = [
  'db.json',
  'db.backup.json',
  '.secrets.json',
  'security-audit.json',
  '.setup-key.txt',
];
const snapshots = new Map();

function saveSnapshots() {
  for (const name of protectedFiles) {
    const filePath = path.join(dataDir, name);
    snapshots.set(name, fs.existsSync(filePath) ? fs.readFileSync(filePath) : null);
  }
}

function restoreSnapshots() {
  for (const [name, content] of snapshots.entries()) {
    const filePath = path.join(dataDir, name);
    if (content === null) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } else {
      fs.writeFileSync(filePath, content);
    }
  }
}

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

async function main() {
  saveSnapshots();
  let serverProc;

  try {
    console.log(`Starting isolated production server on port ${PORT} for stress & race-condition testing...`);
    serverProc = spawn('node', ['scripts/run-next.js', 'start', '-p', String(PORT)], {
      cwd: rootDir,
      stdio: 'ignore',
    });

    const ready = await waitForServer();
    if (!ready) {
      throw new Error('Server failed to start within timeout');
    }

    // 1. Health Endpoint check
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    const healthJson = await healthRes.json();
    if (healthRes.status !== 200 || healthJson.status !== 'ok') {
      throw new Error(`Unexpected health response: ${healthRes.status}`);
    }
    console.log('[PASS] /api/health returned 200 ok');

    // 2. High-concurrency read load (500 parallel requests across storefront + APIs)
    const endpoints = ['/', '/shop', '/privacy', '/terms', '/api/products', '/api/categories', '/api/health'];
    const totalGets = 500;
    const t0 = Date.now();
    const responses = await Promise.all(
      Array.from({ length: totalGets }, (_, idx) => {
        const ep = endpoints[idx % endpoints.length];
        return fetch(`${BASE_URL}${ep}`).then((r) => ({ ep, status: r.status }));
      })
    );
    const elapsedMs = Date.now() - t0;
    const non200 = responses.filter((r) => r.status !== 200);
    if (non200.length > 0) {
      throw new Error(`${non200.length} concurrent GET requests failed: ${JSON.stringify(non200.slice(0, 5))}`);
    }
    console.log(`[PASS] ${totalGets}/${totalGets} concurrent GET requests returned HTTP 200 in ${elapsedMs}ms`);

    // 3. Concurrency Race Condition & Oversell Test:
    // Set stock on prod-02 to 3 units, inject an isolated test customer session, and fire 10 parallel order requests (quantity 1 each)
    const dbFile = path.join(dataDir, 'db.json');
    const dbData = JSON.parse(fs.readFileSync(dbFile, 'utf-8'));
    const targetProduct = dbData.products.find((p) => p.id === 'prod-02') || dbData.products[0];
    targetProduct.stock_quantity = 3;
    const stressToken = crypto.randomBytes(32).toString('hex');
    const stressTokenHash = crypto.createHash('sha256').update(stressToken).digest('hex');
    dbData.customers ??= [];
    dbData.customerSessions ??= [];
    dbData.customers.push({ id: 'stress-customer', name: 'Stress Tester', phone: '9848000000', joined: new Date().toISOString() });
    dbData.customerSessions.push({ customerId: 'stress-customer', hash: stressTokenHash, expires: Date.now() + 3600_000 });
    fs.writeFileSync(dbFile, JSON.stringify(dbData, null, 2), 'utf-8');

    const orderAttempt = (i) =>
      fetch(`${BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: BASE_URL,
          Cookie: `nkp_customer=${stressToken}`,
          'X-Forwarded-For': `10.0.0.${10 + i}`,
        },
        body: JSON.stringify({
          customer_name: `Stress Tester ${i}`,
          customer_phone: `984800000${i}`,
          payment_method: 'CASH_AT_SHOP',
          items: [{ product_id: targetProduct.id, quantity: 1 }],
        }),
      }).then(async (r) => ({ status: r.status, body: await r.json() }));

    const orderResults = await Promise.all(Array.from({ length: 10 }, (_, i) => orderAttempt(i)));
    const created = orderResults.filter((r) => r.status === 201);
    const rejected = orderResults.filter((r) => r.status === 400);
    const serverErrors = orderResults.filter((r) => r.status >= 500);

    if (serverErrors.length > 0) {
      throw new Error(`Concurrent checkout produced ${serverErrors.length} 500 errors`);
    }
    if (created.length !== 3 || rejected.length !== 7) {
      throw new Error(
        `Race condition check failed! Expected 3 created & 7 rejected for 3 stock, got created=${created.length}, rejected=${rejected.length}`
      );
    }

    // Verify db.json remains valid JSON and stock is strictly 0 (not negative)
    const afterDb = JSON.parse(fs.readFileSync(dbFile, 'utf-8'));
    const afterProd = afterDb.products.find((p) => p.id === targetProduct.id);
    if (!afterProd || afterProd.stock_quantity !== 0) {
      throw new Error(`Expected exact 0 remaining stock, found ${afterProd?.stock_quantity}`);
    }
    if (!fs.existsSync(path.join(dataDir, 'db.backup.json'))) {
      throw new Error('Rolling backup file data/db.backup.json was not created');
    }

    console.log('[PASS] Concurrent stock race test: 3/10 orders accepted, 7 cleanly rejected, 0 oversold, 0 HTTP 500s');
    console.log('[PASS] Rolling backup data/db.backup.json verified');
    console.log('========================================');
    console.log('STRESS & RECOVERY CHECKS: ALL PASSED');
    console.log('========================================');
  } finally {
    if (serverProc) {
      serverProc.kill();
    }
    restoreSnapshots();
  }
}

main().catch((err) => {
  console.error('STRESS TEST FAILED:', err);
  process.exit(1);
});
