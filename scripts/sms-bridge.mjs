// Publish only the incoming signup webhook on the private tailnet.
// Keep the dev server, owner pages and the rest of the store on loopback.
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';

const endpoint = '/api/customer/phone/inbound';
const localOnly = process.argv.includes('--local-only');
const port = Number(process.env.SHOP_PORT || 3011);
const privatePort = 8443;

if (!localOnly) {
  const state = JSON.parse(execFileSync('tailscale', ['status', '--json'], { encoding: 'utf8' }));
  const host = state.Self?.DNSName?.toLowerCase().replace(/\.$/, '');
  if (state.BackendState !== 'Running' || !host || !/^[a-z0-9.-]+\.ts\.net$/.test(host)) {
    throw Error('Sign in to Tailscale and enable MagicDNS on the shop computer.');
  }
  // The owner can copy the private destination without exposing it on the storefront.
  mkdirSync('data', { recursive: true });
  writeFileSync('data/.sms-bridge-host', host, { mode: 0o600 });
  if (process.argv.includes('--address-only')) process.exit(0);
  const status = JSON.parse(execFileSync('tailscale', ['serve', 'status', '--json'], { encoding: 'utf8' }) || '{}');
  if (status?.TCP?.[privatePort] || Object.keys(status?.AllowFunnel || {}).some(host => host.endsWith(':' + privatePort))) {
    throw Error('Tailscale port 8443 is already in use. Existing configuration left unchanged.');
  }
}

const server = createServer({ requestTimeout: 10000, maxHeaderSize: 4096 }, async (req, res) => {
  const finish = status => res.writeHead(status, { 'Cache-Control': 'no-store' }).end();
  if (req.method !== 'POST' || req.url !== endpoint) return finish(404);
  const authorization = req.headers.authorization;
  if (!/^Bearer [\w-]{43}$/.test(authorization || '')) return finish(401);
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return finish(415);
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 1024) return finish(413);
      chunks.push(chunk);
    }
    const result = await fetch('http://127.0.0.1:' + port + endpoint, {
      method: 'POST', headers: { authorization, 'Content-Type': 'application/json' },
      body: Buffer.concat(chunks), redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    await result.body?.cancel();
    finish(result.status);
  } catch {
    finish(503);
  }
});

server.listen(0, '127.0.0.1', () => {
  const address = 'http://127.0.0.1:' + server.address().port;
  console.log('Local signup receiver', address + endpoint);
  if (localOnly) return;
  console.log('Append ' + endpoint + ' to the HTTPS address below. Keep this process running.');
  // Foreground Serve removes its temporary listener when this process exits.
  const serve = spawn('tailscale', ['serve', '--https=' + privatePort, address], { stdio: 'inherit' });
  serve.once('exit', code => {
    server.close();
    process.exitCode = code ?? 0;
  });
  process.once('SIGINT', () => serve.kill());
  process.once('SIGTERM', () => serve.kill());
});
