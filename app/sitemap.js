import { projects } from '@/data/projects';
import { guides } from '@/data/guides';
import { products } from '@/data/products';
import { catalogPages } from '@/data/catalogPages';
import { buyerGuides } from '@/data/buyerGuides';
import { servicePages } from '@/data/servicePages';
import { locations } from '@/data/locations';
import { watchVideos } from '@/data/watchVideos';
import { absoluteUrl, getSiteUrl } from '@/lib/siteUrl';
import { gitLastModified } from '@/lib/gitLastmod';

const BASE_URL = getSiteUrl();

// Next.js inserts video fields directly into the XML.
function escapeXml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function withLastmod(entry, files) {
  const lastModified = gitLastModified(files);
  return lastModified ? { ...entry, lastModified } : entry;
}

export default function sitemap() {
  const staticEntries = [
    { path: '/', changeFrequency: 'weekly', priority: 1, files: ['app/page.js'] },
    { path: '/about', changeFrequency: 'monthly', priority: 0.85, files: ['app/about/page.js'] },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.85, files: ['app/contact/page.js'] },
    { path: '/products', changeFrequency: 'weekly', priority: 0.9, files: ['app/products/page.js', 'data/products.js', 'data/catalogPages.js'] },
    { path: '/works', changeFrequency: 'weekly', priority: 0.9, files: ['app/works/page.js', 'data/projects.js'] },
    { path: '/guides', changeFrequency: 'monthly', priority: 0.85, files: ['app/guides/page.js', 'data/guides.js', 'data/buyerGuides.js'] },
  ].map(({ path, changeFrequency, priority, files }) => withLastmod({
    url: `${BASE_URL}${path}`,
    changeFrequency,
    priority,
  }, files));

  const projectEntries = projects.map((project) => withLastmod({
    url: `${BASE_URL}/works/${project.id}`,
    changeFrequency: 'monthly',
    priority: 0.75,
  }, ['data/projects.js', 'app/works/[id]/page.js']));

  const guideEntries = guides.map((guide) => withLastmod({
    url: `${BASE_URL}/guides/${guide.id}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }, ['data/guides.js', 'data/guideNotes.js', 'app/guides/[id]/page.js']));

  const productEntries = products.map((product) => withLastmod({
    url: `${BASE_URL}/products/${product.id}`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }, ['data/products.js', 'app/products/[id]/page.js']));

  const catalogEntries = catalogPages.map((page) => withLastmod({
    url: `${BASE_URL}/products/${page.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }, ['data/catalogPages.js', 'app/products/[id]/page.js']));

  const buyerGuideEntries = buyerGuides.map((page) => withLastmod({
    url: `${BASE_URL}/guides/${page.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }, ['data/buyerGuides.js', 'app/guides/[id]/page.js']));

  const serviceEntries = servicePages.map((page) => withLastmod({
    url: `${BASE_URL}/services/${page.slug}`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }, ['data/servicePages.js', 'app/services/[slug]/page.js']));

  const locationEntries = locations.map((location) => withLastmod({
    url: `${BASE_URL}/locations/${location.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }, ['data/locations.js', 'app/locations/[slug]/page.js']));

  return [
    ...staticEntries,
    ...projectEntries,
    ...watchVideos.map(({ path, video, title, description, duration, source }) => {
      const parentData = source.index.href === '/works' ? 'data/projects.js' : 'data/guides.js';
      const videoEntry = {
        title: escapeXml(title),
        description: escapeXml(description),
        thumbnail_loc: escapeXml(absoluteUrl(video.poster)),
        content_loc: escapeXml(absoluteUrl(video.url)),
      };
      if (Number.isInteger(duration) && duration > 0) {
        videoEntry.duration = duration;
      }
      return withLastmod({
        url: absoluteUrl(path),
        videos: [videoEntry],
      }, ['data/watchVideos.js', 'data/watchTitleOverrides.js', 'data/watchDescriptionOverrides.js', 'data/videoDurations.js', parentData, 'app/watch/[clip]/page.js']);
    }),
    ...guideEntries,
    ...productEntries,
    ...catalogEntries,
    ...buyerGuideEntries,
    ...serviceEntries,
    ...locationEntries,
  ];
}
