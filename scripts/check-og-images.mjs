import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BUILD_DIR = path.join(ROOT, '.next', 'server', 'app');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_HOSTS = new Set(
  [
    'cereburumsports.site',
    'www.cereburumsports.site',
    hostFromEnv(process.env.NEXT_PUBLIC_SITE_URL),
  ].filter(Boolean),
);
const MEDIA_ORIGIN = (process.env.NEXT_PUBLIC_MEDIA_URL || 'https://media.cereburumsports.site').replace(/\/$/, '');

function hostFromEnv(value) {
  if (!value) return '';
  try {
    return new URL(value).hostname;
  } catch {
    return '';
  }
}

function walkHtml(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, files);
    else if (entry.name.endsWith('.html')) files.push(full);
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
    for (const match of html.matchAll(pattern)) urls.push(match[1]);
  }
  return urls;
}

function localPublicFile(urlString) {
  let parsed;
  try {
    parsed = new URL(urlString, 'https://cereburumsports.site');
  } catch {
    return null;
  }
  const isSiteHost = SITE_HOSTS.has(parsed.hostname) || parsed.hostname === 'localhost';
  if (!isSiteHost && !urlString.startsWith('/')) return null;
  const pathname = decodeURIComponent(parsed.pathname);
  if (!pathname || pathname.includes('..')) return null;
  return path.join(PUBLIC_DIR, pathname.replace(/^\//, ''));
}

async function remoteOk(urlString) {
  const response = await fetch(urlString, {
    method: 'GET',
    redirect: 'follow',
    headers: { 'User-Agent': 'cereburum-og-image-check' },
  });
  const type = response.headers.get('content-type') || '';
  return response.status === 200 && type.startsWith('image/');
}

async function checkUrl(urlString) {
  const localFile = localPublicFile(urlString);
  if (localFile && fs.existsSync(localFile) && fs.statSync(localFile).isFile()) {
    return { ok: true };
  }

  try {
    if (await remoteOk(urlString)) return { ok: true };
  } catch {
    // Fall through to the media-host equivalent when a local build emits site-origin media paths.
  }

  if (localFile) {
    const mediaUrl = `${MEDIA_ORIGIN}${new URL(urlString, 'https://cereburumsports.site').pathname}`;
    try {
      if (await remoteOk(mediaUrl)) return { ok: true };
      return { ok: false, reason: `local file missing and media URL did not return 200: ${mediaUrl}` };
    } catch (error) {
      return { ok: false, reason: error.message };
    }
  }

  return { ok: false, reason: 'remote URL did not return 200 image' };
}

const htmlFiles = walkHtml(BUILD_DIR);
if (!htmlFiles.length) {
  console.error('No built HTML found under .next/server/app. Run next build first.');
  process.exit(1);
}

const seen = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const url of ogImageUrls(html)) {
    if (!seen.has(url)) seen.set(url, []);
    seen.get(url).push(path.relative(BUILD_DIR, file));
  }
}

if (!seen.size) {
  console.error('No og:image tags found in the built HTML.');
  process.exit(1);
}

const failures = [];
for (const [url, pages] of seen) {
  const result = await checkUrl(url);
  if (!result.ok) failures.push({ url, pages, reason: result.reason });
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

console.log(`og:image check passed for ${seen.size} unique URL(s) across ${htmlFiles.length} page(s).`);
