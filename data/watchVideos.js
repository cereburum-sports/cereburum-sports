import { projects } from '@/data/projects';
import { getGuideCover, guides } from '@/data/guides';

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

      const description = pilot
        ? 'See the floodlit cricket practice enclosure at the three-ground sports complex in Sahiwal, which uses Parachute 24 netting.'
        : item.alt || 'Video from ' + source.title;
      entry = {
        slug,
        path: '/watch/' + slug,
        title: pilot ? 'Watch the Sahiwal sports complex at night'
          : item.alt?.split(' — ')[0] || source.title + ' video',
        description,
        source: { path: source.path, title: source.title, index: source.index },
        video: { ...item, poster: item.poster || source.cover },
      };
      if (!entry.video.poster) throw new Error('Missing watch thumbnail: ' + file);
      byUrl.set(item.url, entry);
    }
  }
}

export const watchVideos = [...byUrl.values()];
