import { execFileSync } from 'node:child_process';

const cache = new Map();

function lastCommitIso(filePath) {
  if (cache.has(filePath)) return cache.get(filePath);
  let iso = null;
  try {
    iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', filePath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim() || null;
  } catch {
    iso = null;
  }
  cache.set(filePath, iso);
  return iso;
}

/** Latest git commit date among the given content files. */
export function gitLastModified(filePaths) {
  let latest = null;
  let latestMs = -Infinity;
  for (const filePath of filePaths) {
    const iso = lastCommitIso(filePath);
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (Number.isFinite(ms) && ms > latestMs) {
      latest = iso;
      latestMs = ms;
    }
  }
  return latest;
}
