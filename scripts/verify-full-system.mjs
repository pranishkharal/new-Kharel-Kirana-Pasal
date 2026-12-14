// ============================================================================
// SYSTEM VERIFICATION, SECURITY PENETRATION & INTEGRATION TEST RUNNER
// NEW KHAREL KIRANA PASAL
// ============================================================================

import fs from 'fs';
import crypto from 'crypto';
import { spawn, execSync } from 'child_process';
import path from 'path';

const PORT = 3005;
const BASE_URL = `http://localhost:${PORT}`;

// Ephemeral test credentials passed only to isolated test server child process
const TEST_OWNER_USER = 'test_owner';
const TEST_OWNER_PASS = `Test_${crypto.randomBytes(12).toString('hex')}`;
const TEST_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(urlPath, options = {}) {
  const url = `${BASE_URL}${urlPath}`;
  const response = await fetch(url, { redirect: 'manual', ...options });
  const data = await response.json().catch(() => null);
  return { status: response.status, headers: response.headers, data };
}

function extractCookie(headers, name) {
  const raw = headers.getSetCookie ? headers.getSetCookie().join('; ') : (headers.get('set-cookie') || '');
  const match = raw.match(new RegExp(`${name}=([^;]+)`));
  return match ? `${name}=${match[1]}` : '';
}

function extractSessionCookie(headers) {
  return extractCookie(headers, 'nkp_admin_session');
}

async function runTests() {
  console.log('--- STARTING COMPREHENSIVE SECURITY & INTEGRATION TESTS ---');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Verify Shop Settings & HTTP Security Headers
    console.log('\nTest Suite 1: Shop Identity & Security Headers');
    const settingsRes = await request('/api/settings');
    assert(settingsRes.status === 200, 'Settings endpoint returns HTTP 200');
    assert(settingsRes.data?.data?.shop_name === 'New Kharel Kirana Pasal', 'Shop name is New Kharel Kirana Pasal');
    assert(settingsRes.data?.data?.phone === '9848113881', 'Shop phone number is 9848113881');
    assert(settingsRes.data?.data?.currency === 'NPR', 'Currency is NPR (रु.)');
    assert(settingsRes.data?.data?.address.includes('Beluwa, Dang'), 'Physical address is Beluwa, Dang');

    assert(settingsRes.headers.get('x-frame-options') === 'DENY', 'Anti-Clickjacking header X-Frame-Options: DENY present');
    assert(settingsRes.headers.get('x-content-type-options') === 'nosniff', 'X-Content-Type-Options: nosniff present');
    assert((settingsRes.headers.get('content-security-policy') || '').includes("frame-ancestors 'none'"), 'CSP frame-ancestors none present');
    assert(!settingsRes.headers.get('x-powered-by'), 'X-Powered-By header is hidden');

    // 2. Verify Unauthenticated Access Denial (Admin & Sensitive Endpoints)
    console.log('\nTest Suite 2: Perimeter & API Unauthenticated Access Blocks');
    const adminPageRes = await request('/admin');
    assert(adminPageRes.status === 307 || adminPageRes.status === 302, `Unauthenticated /admin redirected (${adminPageRes.status})`);

    const unauthOrders = await request('/api/orders');
    assert(unauthOrders.status === 401, 'Unauthenticated GET /api/orders blocked with HTTP 401');

    const unauthStats = await request('/api/admin/stats');
    assert(unauthStats.status === 401, 'Unauthenticated GET /api/admin/stats blocked with HTTP 401');

    const unauthCust = await request('/api/admin/customers');
    assert(unauthCust.status === 401, 'Unauthenticated GET /api/admin/customers blocked with HTTP 401');

    const unauthSettingsPatch = await request('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shop_name: 'Hacked Shop' })
    });
    assert(unauthSettingsPatch.status === 401, 'Unauthenticated PATCH /api/settings blocked with HTTP 401');

    const unauthProdPost = await request('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Hack', price: 1, unit: 'kg', category_id: 'cat-01' })
    });
    assert(unauthProdPost.status === 401, 'Unauthenticated POST /api/products blocked with HTTP 401');

    // 3. Verify Categories & Catalog Compliance
    console.log('\nTest Suite 3: Category & Catalog Compliance');
    const catRes = await request('/api/categories');
    assert(catRes.status === 200, 'Categories endpoint returns HTTP 200');
    const categories = catRes.data?.data || [];
    assert(categories.length >= 8, `Found ${categories.length} active categories`);
    assert(!categories.some((c) => c.slug.includes('dairy')), 'Zero dairy categories');
    assert(!categories.some((c) => c.slug.includes('cloth')), 'Zero clothing categories');
    assert(!categories.some((c) => c.slug.includes('fruit')), 'Zero fresh produce categories');

    const prodRes = await request('/api/products');
    assert(prodRes.status === 200, 'Products endpoint returns HTTP 200');
    const products = prodRes.data?.data || [];
    assert(products.length >= 15, `Found ${products.length} products loaded in database`);
    const sampleProduct = products[0];
    const initialStock = sampleProduct.stock_quantity;

    // 4. Customer Auth, Shop Pickup Checkout, Stock Decrement & Receipt Token Guard
    console.log('\nTest Suite 4: Customer Auth, Shop Pickup Checkout, Stock Decrement & Receipt Token Guard');
    const unauthOrderRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Subash Sharma',
        customer_phone: '9848113881',
        items: [{ product_id: sampleProduct.id, quantity: 1 }]
      })
    });
    assert(unauthOrderRes.status === 401, 'Unauthenticated POST /api/orders blocked with HTTP 401');

    // Authenticate Owner first so we can approve a test customer phone signup
    const preOwnerLogin = await request('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: TEST_OWNER_USER, password: TEST_OWNER_PASS })
    });
    const preOwnerCookie = extractSessionCookie(preOwnerLogin.headers);

    const signupRes = await request('/api/customer/phone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'signup',
        name: 'Subash Sharma',
        phone: '9848000123',
        password: 'CustomerPass123!'
      })
    });
    const signupCookie = extractCookie(signupRes.headers, 'nkp_phone_signup');
    const signupCode = signupRes.data?.signup?.code;
    assert(signupRes.status === 202 && Boolean(signupCookie) && /^\d{8}$/.test(signupCode || ''), 'Customer phone signup initiates 8-digit verification code');

    const approveCustRes = await request('/api/admin/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: preOwnerCookie },
      body: JSON.stringify({ phone: '9848000123', code: signupCode })
    });
    assert(approveCustRes.status === 200 && approveCustRes.data?.success, 'Owner approved customer phone signup');

    const claimCustRes = await request('/api/customer/phone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: signupCookie },
      body: JSON.stringify({ action: 'check' })
    });
    const customerCookie = extractCookie(claimCustRes.headers, 'nkp_customer');
    assert(claimCustRes.status === 200 && customerCookie.startsWith('nkp_customer='), 'Customer session cookie issued after verification');

    const orderRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: customerCookie },
      body: JSON.stringify({
        customer_name: 'Subash Sharma',
        customer_phone: '9848113881',
        customer_notes: 'Private customer note',
        items: [{ product_id: sampleProduct.id, quantity: 2 }]
      })
    });

    assert(orderRes.status === 201, 'Order created successfully with HTTP 201');
    const createdOrder = orderRes.data?.data;
    assert(createdOrder?.order_number.startsWith('NKP-'), `Generated unique order number: ${createdOrder?.order_number}`);
    assert(Boolean(createdOrder?.receipt_token), 'Checkout returns signed HMAC receipt_token');

    const updatedProdRes = await request(`/api/products/${sampleProduct.id}`);
    assert(updatedProdRes.data?.data?.stock_quantity === initialStock - 2, 'Stock atomically decremented');

    const unauthReceiptGet = await request(`/api/orders/${createdOrder.id}`);
    assert(unauthReceiptGet.status === 401, 'GET /api/orders/:id without token/session blocked with HTTP 401');

    const badTokenReceiptGet = await request(`/api/orders/${createdOrder.id}?token=forged_token`);
    assert(badTokenReceiptGet.status === 401, 'GET /api/orders/:id with forged token blocked with HTTP 401');

    const validTokenReceiptGet = await request(`/api/orders/${createdOrder.id}?token=${encodeURIComponent(createdOrder.receipt_token)}`, {
      headers: { Cookie: customerCookie }
    });
    assert(validTokenReceiptGet.status === 200, 'GET /api/orders/:id with signed receipt token and customer session succeeds');

    // 5. Order Tracking Privacy & Auth Guard
    console.log('\nTest Suite 5: Order Tracking Privacy & Auth Guard');
    const unauthTrackRes = await request(`/api/orders/track?number=${createdOrder.order_number}`);
    assert(unauthTrackRes.status === 401, 'Unauthenticated order tracking blocked with HTTP 401');

    const trackRes = await request(`/api/orders/track?number=${createdOrder.order_number}`, {
      headers: { Cookie: customerCookie }
    });
    assert(trackRes.status === 200, 'Authenticated customer order tracking returned HTTP 200');
    assert(trackRes.data?.data?.customer_phone === '98******23' || trackRes.data?.data?.customer_phone === '98******81', `Phone number masked on tracking lookup (${trackRes.data?.data?.customer_phone})`);
    assert(trackRes.data?.data?.customer_name === 'Subash S.', `Customer surname masked on tracking lookup (${trackRes.data?.data?.customer_name})`);
    assert(trackRes.data?.data?.customer_notes === undefined, 'Private customer notes stripped on tracking lookup');

    // 6. Owner Authentication + Authenticated Admin Operations
    console.log('\nTest Suite 6: Owner Login, Session Cookie & Authenticated Operations');
    const loginRes = await request('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: TEST_OWNER_USER, password: TEST_OWNER_PASS })
    });
    assert(loginRes.status === 200 && loginRes.data?.success, 'Owner authenticated with HTTP 200');
    const ownerCookie = extractSessionCookie(loginRes.headers);
    assert(ownerCookie.startsWith('nkp_admin_session='), 'Signed HttpOnly session cookie issued');

    const preparingRes = await request(`/api/orders/${createdOrder.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({ status: 'ready_for_pickup', notes: 'Packed at counter' })
    });
    assert(preparingRes.status === 200, 'Authenticated owner updated order status');

    const paymentRes = await request(`/api/orders/${createdOrder.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({ payment_status: 'paid' })
    });
    assert(paymentRes.status === 200 && paymentRes.data?.data?.payment_status === 'paid', 'Authenticated owner marked payment paid');

    // 7. Mobile Banking Checkout & Customer Ledger
    console.log('\nTest Suite 7: Mobile Banking Checkout & Customer Payment Ledger');
    const mbRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: customerCookie },
      body: JSON.stringify({
        customer_name: 'Sita Oli',
        customer_phone: '9848113881',
        payment_method: 'MOBILE_BANKING',
        payment_bank_name: 'Global IME Bank',
        payment_reference: 'GIME-998877',
        items: [{ product_id: sampleProduct.id, quantity: 2 }]
      })
    });
    assert(mbRes.status === 201 && mbRes.data?.data?.payment_status === 'pending_verification', 'Mobile Banking order placed as pending_verification');

    const custLedgerRes = await request('/api/admin/customers?search=GIME-998877', {
      headers: { Cookie: ownerCookie }
    });
    assert(custLedgerRes.status === 200 && custLedgerRes.data?.data?.length === 1, 'Authenticated ledger searchable by Mobile Banking reference ID');

    // 8. Magic-Byte Upload Security & RBAC Enforcement
    console.log('\nTest Suite 8: Magic-Byte Upload Defense & RBAC Enforcement');
    const fakePngForm = new FormData();
    fakePngForm.append('file', new Blob(['<html><script>alert(1)</script></html>'], { type: 'image/png' }), 'evil.png');
    const fakeQrRes = await fetch(`${BASE_URL}/api/admin/upload-qr`, {
      method: 'POST',
      headers: { Cookie: ownerCookie },
      body: fakePngForm
    });
    assert(fakeQrRes.status === 400, 'Disguised HTML upload claiming image/png rejected by magic-byte check');

    const pngBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
    const realPngForm = new FormData();
    realPngForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'real-qr.png');
    const realQrRes = await fetch(`${BASE_URL}/api/admin/upload-qr`, {
      method: 'POST',
      headers: { Cookie: ownerCookie },
      body: realPngForm
    });
    assert(realQrRes.status === 200, 'Authentic PNG QR upload accepted for Owner');
    await fetch(`${BASE_URL}/api/admin/upload-qr`, { method: 'DELETE', headers: { Cookie: ownerCookie } });

    // Test RBAC: Cashier cannot modify Shop Settings or Products
    const cashierCreateRes = await request('/api/admin/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({
        username: 'test_cashier',
        full_name: 'Counter Cashier',
        role: 'cashier',
        phone: '9848113881',
        email: 'cashier_test@gmail.com',
        password: 'CashierPass123!'
      })
    });
    assert(cashierCreateRes.status === 201, 'Owner created restricted cashier account with Gmail');

    const cashierLoginRes = await request('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'cashier_test@gmail.com', password: 'CashierPass123!' })
    });
    const cashierCookie = extractSessionCookie(cashierLoginRes.headers);
    assert(cashierLoginRes.status === 200 && cashierCookie, 'Cashier authenticated cleanly using Gmail address');

    const unconfiguredOtpRes = await request('/api/admin/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'cashier_test@gmail.com' })
    });
    assert(
      unconfiguredOtpRes.status === 503 && unconfiguredOtpRes.data?.smtpUnconfigured === true,
      'Forgot password rejects honestly with HTTP 503 when Gmail SMTP env vars are missing'
    );

    const badResetOtpRes = await request('/api/admin/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'cashier_test@gmail.com',
        otp: '000000',
        new_password: 'NewPassword99!'
      })
    });
    assert(badResetOtpRes.status === 400, 'Invalid/unissued 6-digit OTP reset rejected cleanly (HTTP 400)');

    const cashierSettingsTry = await request('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cashierCookie },
      body: JSON.stringify({ bank_account_number: '999999999' })
    });
    assert(cashierSettingsTry.status === 403, 'RBAC blocked Cashier from modifying Shop/Bank Settings (HTTP 403)');

    const cashierVerifyPayment = await request(`/api/orders/${mbRes.data.data.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cashierCookie },
      body: JSON.stringify({ payment_status: 'paid' })
    });
    assert(cashierVerifyPayment.status === 200, 'RBAC allowed Cashier to verify Mobile Banking payment');

    // 9. Brute-Force Login Rate Limit Test
    console.log('\nTest Suite 9: Brute-Force Lockout & Input Tampering');
    let rateLimited = false;
    for (let i = 0; i < 6; i++) {
      const badLogin = await request('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'hacker', password: `wrong_${i}` })
      });
      if (badLogin.status === 429) {
        rateLimited = true;
        break;
      }
    }
    assert(rateLimited, 'Brute-force login attempts locked out with HTTP 429');

    const oversellRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: customerCookie },
      body: JSON.stringify({
        customer_name: 'Test',
        customer_phone: '9848113881',
        items: [{ product_id: sampleProduct.id, quantity: 999999 }]
      })
    });
    assert(oversellRes.status === 400, 'Overselling / invalid quantity rejected by server');

    // Negative price tampering check on PUT /api/products/:id
    const negPriceRes = await request(`/api/products/${sampleProduct.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({ price: -50 })
    });
    assert(negPriceRes.status === 400, 'Negative price update rejected on PUT /api/products/:id');

    // Public settings privacy check when mobile banking disabled
    const disableMbRes = await request('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({
        mobile_banking_enabled: false,
        bank_account_number: '1234567890'
      })
    });
    const publicDisabledSettings = await request('/api/settings');
    assert(
      disableMbRes.status === 200 && publicDisabledSettings.data?.data?.bank_account_number === null,
      'Disabled Mobile Banking hides bank account details from public /api/settings'
    );

    // IP-spoofing brute-force protection check (rotating fake X-Forwarded-For still triggers per-account lockout)
    let spoofRateLimited = false;
    for (let i = 0; i < 10; i++) {
      const spoofLogin = await request('/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': `198.51.100.${20 + i}`,
        },
        body: JSON.stringify({ username: 'spoof_target', password: `bad_${i}` })
      });
      if (spoofLogin.status === 429) {
        spoofRateLimited = true;
        break;
      }
    }
    assert(spoofRateLimited, 'Rotating X-Forwarded-For header brute-force blocked at account level (HTTP 429)');

    // 10. Customer Feedback & Admin Feedback Guard
    console.log('\nTest Suite 10: Customer Feedback & Admin Feedback Guard');
    const unauthAdminFb = await request('/api/admin/feedback');
    assert(unauthAdminFb.status === 401, 'Unauthenticated GET /api/admin/feedback blocked with HTTP 401');

    const fbCode = crypto.randomBytes(16).toString('hex');
    const fbForm = new FormData();
    fbForm.append('code', fbCode);
    fbForm.append('message', 'Great service and fresh Jeera Masino rice.');
    const fbPostRes = await fetch(`${BASE_URL}/api/feedback`, {
      method: 'POST',
      headers: { Cookie: customerCookie },
      body: fbForm
    });
    assert(fbPostRes.status === 201, 'Customer feedback submitted cleanly with HTTP 201');

    const fbLookupRes = await request('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: fbCode })
    });
    assert(fbLookupRes.status === 200 && fbLookupRes.data?.message?.includes('Jeera Masino'), 'Private feedback lookup works with 32-hex code');

    const adminFbRes = await request('/api/admin/feedback', {
      headers: { Cookie: ownerCookie }
    });
    assert(adminFbRes.status === 200 && Array.isArray(adminFbRes.data) && adminFbRes.data.length >= 1, 'Authenticated owner can list customer feedback');

    console.log(`\n========================================`);
    console.log(`SECURITY & INTEGRATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

    if (failed > 0) {
      throw new Error(`${failed} test assertion(s) failed`);
    }
  } catch (error) {
    console.error('Test execution error:', error);
    throw error;
  }
}

const realRoot = fs.realpathSync(process.cwd());
const dataDir = path.join(realRoot, 'data');
const backupFiles = ['db.json', 'db.backup.json', '.secrets.json', 'security-audit.json', '.setup-key.txt'].map((name) => {
  const full = path.join(dataDir, name);
  return { full, content: fs.existsSync(full) ? fs.readFileSync(full, 'utf-8') : null };
});

const serverProcess = spawn(process.execPath, [path.join(realRoot, 'scripts', 'run-next.js'), 'start', '-p', String(PORT)], {
  cwd: process.cwd(),
  stdio: 'inherit',
  env: {
    ...process.env,
    ADMIN_OWNER_USERNAME: TEST_OWNER_USER,
    ADMIN_OWNER_PASSWORD: TEST_OWNER_PASS,
    ADMIN_SESSION_SECRET: TEST_SESSION_SECRET,
  }
});

function stopServer() {
  if (!serverProcess.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${serverProcess.pid} /T /F`, { stdio: 'ignore' });
    } else {
      serverProcess.kill('SIGTERM');
    }
  } catch {}
}

async function main() {
  console.log(`Waiting for Next.js production server on port ${PORT}...`);
  let isReady = false;
  for (let i = 0; i < 30; i++) {
    await sleep(1000);
    try {
      const res = await fetch(`http://localhost:${PORT}/api/settings`);
      if (res.ok) {
        isReady = true;
        break;
      }
    } catch {}
  }

  if (!isReady) {
    console.error('Server failed to start in time.');
    stopServer();
    process.exit(1);
  }

  try {
    await runTests();
  } catch {
    process.exitCode = 1;
  } finally {
    console.log('Shutting down test server...');
    stopServer();
    for (const item of backupFiles) {
      if (item.content !== null) {
        fs.writeFileSync(item.full, item.content, 'utf-8');
      } else if (fs.existsSync(item.full)) {
        fs.unlinkSync(item.full);
      }
    }
  }
}

main();
