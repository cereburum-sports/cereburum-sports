import Link from 'next/link';
import styles from './WatchLinks.module.css';

export default function WatchLinks({ videos, heading = 'Videos' }) {
  if (!videos?.length) return null;

  return (
    <nav className={styles.wrap} aria-label={heading}>
      <h2 className={styles.heading}>{heading}</h2>
      <ul className={styles.list}>
        {videos.map((video) => (
          <li key={video.slug}>
            <Link href={video.path} className={styles.link}>
              Watch video: {video.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
