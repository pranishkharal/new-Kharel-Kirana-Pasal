import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import readline from 'readline';

const rootDir = path.join(import.meta.dirname, '..');
const dataDir = path.join(rootDir, 'data');
const secretsFile = path.join(dataDir, '.secrets.json');
const auditFile = path.join(dataDir, 'security-audit.json');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function atomicWriteJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { encoding: 'utf-8', mode: 0o600 });
  fs.renameSync(tmp, filePath);
}

function logCliReset(username) {
  try {
    let logs = [];
    if (fs.existsSync(auditFile)) {
      logs = JSON.parse(fs.readFileSync(auditFile, 'utf-8'));
    }
    logs.unshift({
      id: `sec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      event: 'OWNER_PASSWORD_RESET_CLI',
      actor: username,
      ip: 'local-terminal',
      details: `Owner reset password for account "${username}" via local server CLI.`,
      severity: 'warning',
      created_at: new Date().toISOString(),
    });
    if (logs.length > 500) logs = logs.slice(0, 500);
    atomicWriteJson(auditFile, logs);
  } catch {
    // non-fatal audit write error
  }
}

async function prompt(rl, label) {
  return new Promise((resolve) => rl.question(label, (answer) => resolve(answer)));
}

async function main() {
  if (!process.stdin.isTTY) {
    console.error('This recovery script must be run interactively in your local terminal.');
    process.exit(1);
  }

  if (!fs.existsSync(secretsFile)) {
    console.error('No data/.secrets.json vault found yet. Open /admin/login in your browser to run First-Time Setup.');
    process.exit(1);
  }

  const vault = JSON.parse(fs.readFileSync(secretsFile, 'utf-8'));
  const staff = Array.isArray(vault.staff) ? vault.staff : [];

  console.log('\n============================================================');
  console.log(' NEW KHAREL KIRANA PASAL — LOCAL OWNER PASSWORD RECOVERY CLI');
  console.log('============================================================');

  if (staff.length === 0) {
    console.log('No accounts are registered yet. Check data/.setup-key.txt and complete First-Time Setup at /admin/login.');
    process.exit(0);
  }

  console.log('\nRegistered Admin/Staff Usernames (passwords are encrypted & never shown):');
  for (const acc of staff) {
    console.log(`  • Username: ${acc.username}  | Role: ${acc.role}  | Active: ${acc.is_active}`);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const defaultUser = staff.find((s) => s.role === 'owner')?.username || staff[0].username;
    const chosenInput = (await prompt(rl, `\nEnter username to reset [default: ${defaultUser}]: `)).trim().toLowerCase();
    const targetUsername = chosenInput || defaultUser;

    const target = staff.find((s) => s.username === targetUsername);
    if (!target) {
      console.error(`\nAccount "${targetUsername}" not found.`);
      process.exit(1);
    }

    const newPass = await prompt(rl, 'Enter new strong password (min 8 chars): ');
    if (!newPass || newPass.length < 8) {
      console.error('\nPassword must be at least 8 characters long.');
      process.exit(1);
    }

    const confirmPass = await prompt(rl, 'Confirm new password: ');
    if (newPass !== confirmPass) {
      console.error('\nPasswords do not match. No changes were saved.');
      process.exit(1);
    }

    target.password_hash = hashPassword(newPass);
    target.token_version = (target.token_version || 1) + 1;
    target.is_active = true;
    target.updated_at = new Date().toISOString();

    atomicWriteJson(secretsFile, vault);
    logCliReset(target.username);

    console.log(`\n[SUCCESS] Password updated for "${target.username}" (${target.role}).`);
    console.log('Previous sessions invalidated cleanly.');
    console.log('You can now sign in at: http://localhost:3000/admin/login\n');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('Error resetting password:', err.message);
  process.exit(1);
});
