import fs from 'fs';
import path from 'path';

const rootDir = path.join(import.meta.dirname, '..');
const dataDir = path.join(rootDir, 'data');
const backupsDir = path.join(dataDir, 'backups');
const dbFile = path.join(dataDir, 'db.json');
const auditFile = path.join(dataDir, 'security-audit.json');

if (!fs.existsSync(dbFile)) {
  console.error('No data/db.json found to back up.');
  process.exit(1);
}

fs.mkdirSync(backupsDir, { recursive: true });

// Validate JSON before creating snapshot
const dbRaw = fs.readFileSync(dbFile, 'utf-8');
const parsedDb = JSON.parse(dbRaw);

let auditLog = [];
if (fs.existsSync(auditFile)) {
  try {
    auditLog = JSON.parse(fs.readFileSync(auditFile, 'utf-8'));
  } catch {
    auditLog = [];
  }
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const snapshotPath = path.join(backupsDir, `backup-${stamp}.json`);
const snapshot = {
  created_at: new Date().toISOString(),
  products_count: parsedDb.products?.length ?? 0,
  orders_count: parsedDb.orders?.length ?? 0,
  database: parsedDb,
  security_audit: auditLog,
};

fs.writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2), 'utf-8');

// Retain last 10 snapshots
const existing = fs
  .readdirSync(backupsDir)
  .filter((f) => f.startsWith('backup-') && f.endsWith('.json'))
  .sort();

while (existing.length > 10) {
  const oldest = existing.shift();
  if (oldest) fs.unlinkSync(path.join(backupsDir, oldest));
}

console.log(`Backup snapshot saved: ${snapshotPath}`);
console.log(`Products backed up: ${snapshot.products_count}, Orders backed up: ${snapshot.orders_count}`);
