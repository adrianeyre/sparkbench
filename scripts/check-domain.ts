/**
 * Checks the live custom domain (#8, docs/operations/custom-domain.md):
 * DNS CNAME, HTTPS with a valid certificate, HTTP → HTTPS redirect, page title.
 *
 *   node scripts/check-domain.ts [domain]
 *
 * Exits non-zero if any check fails. Needs network access; not run in CI.
 */
import { execFileSync } from 'node:child_process';
import { resolveCname } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';

const domain = process.argv[2] ?? 'sparkbench.adrianeyre.co.uk';
const target = 'adrianeyre.github.io';
let failed = false;

function report(ok: boolean, label: string, detail: string): void {
  if (!ok) failed = true;
  console.log(`${ok ? '✓' : '✗'} ${label}: ${detail}`);
}

async function checkCname(): Promise<void> {
  try {
    const names = await resolveCname(domain);
    report(names.includes(target), 'CNAME', names.join(', ') || '(none)');
  } catch (error) {
    report(
      false,
      'CNAME',
      `no CNAME record (${(error as NodeJS.ErrnoException).code ?? String(error)}); is the Cloudflare record set to DNS only?`,
    );
  }
  try {
    const dig = execFileSync('dig', ['+short', domain, 'CNAME'], { encoding: 'utf8' }).trim();
    report(dig === `${target}.`, 'dig +short CNAME', dig || '(empty)');
  } catch {
    console.log('- dig not available; skipped');
  }
}

async function checkHttps(): Promise<void> {
  try {
    // fetch verifies the certificate; a bad or missing one throws.
    const response = await fetch(`https://${domain}/`, { redirect: 'manual' });
    report(response.status === 200, 'HTTPS', `status ${response.status}, certificate valid`);
    const title = /<title>([^<]*)<\/title>/i.exec(await response.text())?.[1];
    report(title === 'Sparkbench', 'Page title', title ?? '(none)');
  } catch (error) {
    report(false, 'HTTPS', `${(error as Error).message} ${String((error as Error).cause ?? '')}`);
  }
}

function checkRedirect(): Promise<void> {
  return new Promise((resolve) => {
    const req = httpRequest({ host: domain, path: '/', method: 'HEAD', timeout: 10_000 }, (res) => {
      const location = res.headers.location ?? '';
      report(
        [301, 302, 307, 308].includes(res.statusCode ?? 0) &&
          location.startsWith(`https://${domain}`),
        'HTTP → HTTPS',
        `${res.statusCode} → ${location || '(no Location)'}`,
      );
      res.resume();
      resolve();
    });
    req.on('error', (error) => {
      report(false, 'HTTP → HTTPS', error.message);
      resolve();
    });
    req.end();
  });
}

await checkCname();
await checkHttps();
await checkRedirect();
process.exit(failed ? 1 : 0);
