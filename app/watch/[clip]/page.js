import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import { watchVideos } from '@/data/watchVideos';
import { absoluteUrl } from '@/lib/siteUrl';
import styles from './watch.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return watchVideos.map(({ slug }) => ({ clip: slug }));
}

export async function generateMetadata({ params }) {
  const { clip } = await params;
  const entry = watchVideos.find(({ slug }) => slug === clip);
  if (!entry) notFound();

  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: absoluteUrl(entry.path) },
    openGraph: {
      images: [{ url: absoluteUrl(entry.video.poster), alt: entry.source.title }],
    },
  };
}

export default async function WatchPage({ params }) {
  const { clip } = await params;
  const entry = watchVideos.find(({ slug }) => slug === clip);
  if (!entry) notFound();

  const { title, description, source, path, video } = entry;

  return (
    <article className={styles.page}>
      <div className="container">
        <div className={styles.content}>
          <Breadcrumbs items={[
            { name: 'Home', href: '/' },
            source.index,
            { name: source.title, href: source.path },
            { name: 'Watch video', href: path },
          ]} />
          <h1 id="video-title" className="heading-lg">{title}</h1>
          <video
            className={styles.player}
            controls
            playsInline
            preload="metadata"
            poster={video.poster}
            aria-labelledby="video-title"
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
