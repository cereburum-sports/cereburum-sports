import { projects } from '@/data/projects';
import { getGuideCover, guides } from '@/data/guides';

const BRAND_SUFFIX = /\s*\|\s*Cereburum Sports\s*$/i;
const GENERIC_GUIDE_TITLE = /(?:construction|installation|demonstration) video(?:\s+\d+)?$/i;

// These poster files are missing on the media host. Frames were exported from
// the matching MP4s and are served from this site instead.
const LOCAL_POSTER_FALLBACKS = {
  'sports-complex-sahiwal-5-poster.webp': '/posters/sports-complex-sahiwal-5-poster.webp',
  'sports-complex-sahiwal-6-poster.webp': '/posters/sports-complex-sahiwal-6-poster.webp',
};

const sources = [
  ...projects.map((project) => ({
    path: '/works/' + project.id,
    id: project.id,
    title: project.title,
    index: { name: 'Projects', href: '/works' },
    cover: project.coverImage,
    media: project.media,
  })),
  ...guides.map((guide) => ({
    path: '/guides/' + guide.id,
    id: guide.id,
    title: guide.title,
    index: { name: 'Guides', href: '/guides' },
    cover: getGuideCover(guide),
    media: [
      ...guide.images,
      ...['features', 'applications', 'materials', 'installation', 'benefits']
        .flatMap((section) => guide[section]?.images ?? []),
    ],
  })),
];

function stripBrand(text) {
  let value = String(text || '').trim();
  while (BRAND_SUFFIX.test(value)) {
    value = value.replace(BRAND_SUFFIX, '').trim();
  }
  return value;
}

function tidyWatchText(text) {
  let value = stripBrand(text)
    .replace(/\bviwe\b/gi, 'view')
    .replace(/\bnaturall\b/gi, 'natural')
    .replace(/\bisntall\b/gi, 'install')
    .replace(/\bsahimal\b/gi, 'Sahiwal')
    .replace(/\s*—\s*/g, ' — ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (value) {
    value = value.charAt(0).toUpperCase() + value.slice(1);
  }

  return value.replace(/\bin pakistan\b/gi, 'in Pakistan');
}

function posterFileName(poster) {
  if (!poster) return '';
  try {
    return new URL(poster, 'https://local.invalid').pathname.split('/').pop() || '';
  } catch {
    return String(poster).split('/').pop() || '';
  }
}

function resolvePoster(poster, cover) {
  const fallback = LOCAL_POSTER_FALLBACKS[posterFileName(poster)];
  return fallback || poster || cover;
}

const byUrl = new Map();
const slugs = new Set();

for (const source of sources) {
  for (const item of source.media ?? []) {
    const file = new URL(item.url, 'https://local.invalid').pathname.split('/').pop();
    if (!/\.mp4$/i.test(file)) continue;

    let entry = byUrl.get(item.url);
    if (!entry) {
      const stem = file.replace(/\.mp4$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const pilot = file === 'sports-complex-sahiwal-5.mp4' && source.id === 'sports-complex-sahiwal';
      const slug = pilot ? 'sahiwal-sports-complex-night-view'
        : stem.startsWith(source.id + '-') ? stem : source.id + '-' + stem;
      if (slugs.has(slug)) throw new Error('Duplicate watch slug: ' + slug);
      slugs.add(slug);

      const rawTitle = pilot
        ? 'Watch the Sahiwal sports complex at night'
        : item.alt?.split(' — ')[0] || source.title + ' video';
      let title = tidyWatchText(rawTitle);
      if (!pilot && GENERIC_GUIDE_TITLE.test(title) && source.title && !title.includes(source.title)) {
        title = `${title} — ${source.title}`;
      }

      const rawDescription = pilot
        ? 'See the floodlit cricket practice enclosure at the three-ground sports complex in Sahiwal, which uses Parachute 24 netting.'
        : item.alt || 'Video from ' + source.title;
      const description = tidyWatchText(rawDescription);
      const poster = resolvePoster(item.poster, source.cover);
      if (!poster) throw new Error('Missing watch thumbnail: ' + file);

      entry = {
        slug,
        path: '/watch/' + slug,
        title,
        description,
        source: { path: source.path, title: source.title, index: source.index },
        video: {
          ...item,
          poster,
          fallbackPoster: source.cover || poster,
        },
      };
      byUrl.set(item.url, entry);
    }
  }
}

export const watchVideos = [...byUrl.values()];

const watchByUrl = new Map(watchVideos.map((entry) => [entry.video.url, entry]));
const watchByPath = new Map();
for (const entry of watchVideos) {
  const list = watchByPath.get(entry.source.path) ?? [];
  list.push(entry);
  watchByPath.set(entry.source.path, list);
}

export function getWatchVideoBySlug(slug) {
  return watchVideos.find((entry) => entry.slug === slug);
}

export function getWatchVideoByUrl(url) {
  return watchByUrl.get(url);
}

export function getWatchVideosForPath(path) {
  return watchByPath.get(path) ?? [];
}

export function withWatchLinks(media) {
  return (media ?? []).map((item) => {
    const watch = getWatchVideoByUrl(item.url);
    return watch ? { ...item, watchPath: watch.path, watchTitle: watch.title } : item;
  });
}
