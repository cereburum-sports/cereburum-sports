import fs from 'node:fs';
import path from 'node:path';
import { absoluteMediaUrl, absoluteUrl } from '@/lib/siteUrl';

function pathnameOf(imagePath) {
  if (!imagePath) return '';
  if (/^https?:\/\//i.test(imagePath)) {
    try {
      return new URL(imagePath).pathname;
    } catch {
      return '';
    }
  }
  return imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
}

function publicFileExists(pathname) {
  if (!pathname || pathname.includes('..')) return false;
  const filePath = path.join(process.cwd(), 'public', pathname.replace(/^\//, ''));
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

/**
 * Absolute URL for og:image.
 * Files that exist in /public are served from the site origin.
 * Other media paths stay on the media host.
 */
export function absoluteOgImageUrl(imagePath, fallback = '/images/home/1.jpg') {
  const candidate = imagePath || fallback;
  const pathname = pathnameOf(candidate);
  if (publicFileExists(pathname)) {
    return absoluteUrl(pathname);
  }
  if (candidate !== fallback && publicFileExists(pathnameOf(fallback))) {
    return absoluteUrl(pathnameOf(fallback));
  }
  return absoluteMediaUrl(candidate, fallback);
}
