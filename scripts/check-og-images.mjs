import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const CANONICAL_MEDIA_ORIGIN = 'https://media.cereburumsports.site';
const MEDIA_ORIGIN = (process.env.NEXT_PUBLIC_MEDIA_URL || CANONICAL_MEDIA_ORIGIN).replace(/\/$/, '');
const FETCH_TIMEOUT_MS = 15000;

function walkHtml(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'cache' || entry.name === 'node_modules') continue;
      walkHtml(full, files);
    } else if (entry.name.endsWith('.html') || entry.name.endsWith('.prerender-fallback.html')) {
      files.push(full);
    }
  }
  return files;
}

function findBuiltHtml() {
  const roots = [
    path.join(ROOT, '.next', 'server', 'app'),
    path.join(ROOT, '.next', 'server', 'pages'),
    path.join(ROOT, '.next'),
    path.join(ROOT, '.vercel', 'output'),
    path.join(ROOT, 'out'),
  ];
  const seen = new Set();
  const files = [];
  for (const root of roots) {
    for (const file of walkHtml(root)) {
      if (seen.has(file)) continue;
      seen.add(file);
      files.push(file);
    }
  }
  return files;
}

function ogImageUrls(html) {
  const urls = [];
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/gi,
  ];
  for (const pattern of patterns) {
    for (const match of html.matchAll(pattern)) urls.push(decodeHtml(match[1]));
  }
  return urls;
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function pathnameOf(urlString) {
  let parsed;
  try {
    parsed = new URL(urlString, 'https://cereburumsports.site');
  } catch {
    return null;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(parsed.pathname);
  } catch {
    return null;
  }
  if (!pathname || pathname.includes('..')) return null;
  return pathname;
}

function localPublicFile(pathname) {
  return path.join(PUBLIC_DIR, pathname.replace(/^\//, ''));
}

function mediaOrigins() {
  return [...new Set([MEDIA_ORIGIN, CANONICAL_MEDIA_ORIGIN].filter(Boolean))];
}

async function probeImage(urlString) {
  try {
    const response = await fetch(urlString, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': 'cereburum-og-image-check' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    const type = response.headers.get('content-type') || '';
    if (response.body) await response.body.cancel().catch(() => {});
    if (response.status === 200 && type.startsWith('image/')) return { status: 'ok' };
    if (response.status === 404 || response.status === 410) {
      return { status: 'missing', detail: `${response.status} from ${urlString}` };
    }
    return { status: 'indeterminate', detail: `${response.status} ${type} from ${urlString}` };
  } catch (error) {
    return { status: 'indeterminate', detail: `${error.message} from ${urlString}` };
  }
}

async function checkUrl(urlString) {
  const pathname = pathnameOf(urlString);
  if (!pathname) return { ok: false, reason: 'og:image URL could not be parsed' };

  const localFile = localPublicFile(pathname);
  if (fs.existsSync(localFile) && fs.statSync(localFile).isFile()) {
    return { ok: true };
  }

  let missingDetail = '';
  let indeterminateDetail = '';
  for (const origin of mediaOrigins()) {
    const result = await probeImage(`${origin}${pathname}`);
    if (result.status === 'ok') return { ok: true };
    if (result.status === 'missing') missingDetail = result.detail;
    else indeterminateDetail = result.detail;
  }

  if (missingDetail && !indeterminateDetail) {
    return {
      ok: false,
      reason: `not found in public${pathname} and media host confirmed it is missing (${missingDetail})`,
    };
  }

  if (missingDetail && indeterminateDetail) {
    return {
      ok: false,
      reason: `not found in public${pathname}; one media host reported missing (${missingDetail}) and another check was inconclusive (${indeterminateDetail})`,
    };
  }

  return {
    ok: true,
    warn: `not found in public${pathname}; media host check was inconclusive (${indeterminateDetail})`,
  };
}

function collectFromHtmlFiles(htmlFiles) {
  const seen = new Map();
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    for (const url of ogImageUrls(html)) {
      if (!seen.has(url)) seen.set(url, []);
      seen.get(url).push(path.relative(ROOT, file));
    }
  }
  return seen;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() => resolve(address.port));
    });
    server.on('error', reject);
  });
}

async function waitForServer(origin, attempts = 40) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const response = await fetch(origin, { redirect: 'manual' });
      if (response.status > 0) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Production server did not start at ${origin}`);
}

async function collectFromRunningServer() {
  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const nextBin = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
  const child = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: process.env,
  });

  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  try {
    await waitForServer(origin);
    const sitemapResponse = await fetch(`${origin}/sitemap.xml`);
    if (!sitemapResponse.ok) {
      throw new Error(`Could not read sitemap from the production server (${sitemapResponse.status})`);
    }
    const sitemap = await sitemapResponse.text();
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    if (!locs.length) throw new Error('Sitemap contained no URLs');

    const seen = new Map();
    for (const loc of locs) {
      const pagePath = new URL(loc).pathname;
      const response = await fetch(`${origin}${pagePath}`);
      if (!response.ok) {
        throw new Error(`Production server returned ${response.status} for ${pagePath}`);
      }
      const html = await response.text();
      for (const url of ogImageUrls(html)) {
        if (!seen.has(url)) seen.set(url, []);
        seen.get(url).push(pagePath);
      }
    }
    return { seen, pageCount: locs.length };
  } catch (error) {
    const detail = stderr.trim();
    throw new Error(detail ? `${error.message}\n${detail}` : error.message);
  } finally {
    child.kill('SIGTERM');
  }
}

async function collectOgImages() {
  const htmlFiles = findBuiltHtml().filter((file) => {
    try {
      return ogImageUrls(fs.readFileSync(file, 'utf8')).length > 0;
    } catch {
      return false;
    }
  });

  if (htmlFiles.length) {
    return {
      source: `built HTML (${htmlFiles.length} file(s))`,
      seen: collectFromHtmlFiles(htmlFiles),
      pageCount: htmlFiles.length,
    };
  }

  console.log('No prerendered HTML with og:image was found on disk. Reading og:image from the production server instead.');
  const crawled = await collectFromRunningServer();
  return {
    source: `production server (${crawled.pageCount} sitemap page(s))`,
    seen: crawled.seen,
    pageCount: crawled.pageCount,
  };
}

const collected = await collectOgImages();
if (!collected.seen.size) {
  console.error(`No og:image tags found via ${collected.source}.`);
  process.exit(1);
}

const failures = [];
const warnings = [];
for (const [url, pages] of collected.seen) {
  const result = await checkUrl(url);
  if (!result.ok) failures.push({ url, pages, reason: result.reason });
  else if (result.warn) warnings.push({ url, pages, reason: result.warn });
}

if (warnings.length) {
  console.warn(`og:image check warning for ${warnings.length} URL(s); media host could not be confirmed:`);
  for (const warning of warnings) {
    console.warn(`- ${warning.url}`);
    console.warn(`  ${warning.reason}`);
    console.warn(`  pages: ${warning.pages.slice(0, 5).join(', ')}`);
  }
}

if (failures.length) {
  console.error(`og:image check failed for ${failures.length} URL(s):`);
  for (const failure of failures) {
    console.error(`- ${failure.url}`);
    console.error(`  ${failure.reason}`);
    console.error(`  pages: ${failure.pages.slice(0, 5).join(', ')}`);
  }
  process.exit(1);
}

console.log(`og:image check passed for ${collected.seen.size} unique URL(s) from ${collected.source}.`);
