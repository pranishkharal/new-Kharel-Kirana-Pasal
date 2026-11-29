const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Resolve NTFS junction / symlink to canonical real path so Next.js / Turbopack
// never mixes junction cwd with fs.realpathSync() on Windows.
const realDir = fs.realpathSync(process.cwd());
const args = process.argv.slice(2);
const nextBin = require.resolve('next/dist/bin/next', { paths: [realDir] });

const cleanEnv = { ...process.env };
if (cleanEnv.INIT_CWD) cleanEnv.INIT_CWD = realDir;
if (cleanEnv.PWD) cleanEnv.PWD = realDir;

const child = spawn(process.execPath, [nextBin, ...args], {
  cwd: realDir,
  stdio: 'inherit',
  env: cleanEnv,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
