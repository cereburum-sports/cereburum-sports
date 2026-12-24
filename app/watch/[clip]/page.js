import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs, { breadcrumbJsonLd } from '@/components/Breadcrumbs';
import { getWatchVideoBySlug, watchVideos } from '@/data/watchVideos';
import { absoluteUrl } from '@/lib/siteUrl';
import styles from './watch.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return watchVideos.map(({ slug }) => ({ clip: slug }));
}

function watchBreadcrumbs(entry) {
  return [
    { name: 'Home', href: '/' },
    entry.source.index,
    { name: entry.source.title, href: entry.source.path },
    { name: 'Watch video', href: entry.path },
  ];
}

export async function generateMetadata({ params }) {
  const { clip } = await params;
  const entry = getWatchVideoBySlug(clip);
  if (!entry) notFound();

  const posterUrl = absoluteUrl(entry.video.poster);

  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: absoluteUrl(entry.path) },
    openGraph: {
      images: [{ url: posterUrl, alt: entry.title }],
    },
  };
}

export default async function WatchPage({ params }) {
  const { clip } = await params;
  const entry = getWatchVideoBySlug(clip);
  if (!entry) notFound();

  const { title, description, source, path, video } = entry;
  const pageUrl = absoluteUrl(path);
  const posterUrl = absoluteUrl(video.poster);
  const contentUrl = absoluteUrl(video.url);
  const breadcrumbItems = watchBreadcrumbs(entry);

  // TODO(owner): add uploadDate (and duration) only when a real publish date
  // or measured runtime is available. Do not invent either field.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd(breadcrumbItems),
      {
        '@type': 'VideoObject',
        name: title,
        description,
        thumbnailUrl: posterUrl,
        contentUrl,
        url: pageUrl,
      },
    ],
  };

  return (
    <article className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container">
        <div className={styles.content}>
          <Breadcrumbs items={breadcrumbItems} />
          <h1 id="video-title" className="heading-lg">{title}</h1>
          <video
            className={styles.player}
            controls
            playsInline
            preload="metadata"
            poster={video.poster}
            aria-labelledby="video-title"
            style={{
              backgroundImage: `url("${video.poster}"), url("${video.fallbackPoster}")`,
            }}
          >
            <source src={video.url} type="video/mp4" />
            <a href={video.url}>Open the MP4 video</a>
          </video>
          <p className={styles.description}>{description}</p>
          <Link className="btn btn-outline" href={source.path}>{source.index.href === '/works' ? 'View project and gallery' : 'View guide and gallery'}</Link>
        </div>
      </div>
    </article>
  );
}
