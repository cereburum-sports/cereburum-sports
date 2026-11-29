import ClientGuidesPage from './ClientGuidesPage';
import { guides, guideCategories as categories } from '../../data/guides';
import { absoluteUrl, absoluteMediaUrl } from '@/lib/siteUrl';
import { breadcrumbJsonLd } from '@/components/Breadcrumbs';
import { buyerGuides } from '@/data/buyerGuides';
import Link from 'next/link';
import styles from './guides.module.css';

const guidesUrl = absoluteUrl('/guides');
const breadcrumbItems = [
  { name: 'Home', href: '/' },
  { name: 'Guides', href: '/guides' },
];

export const metadata = {
  title: 'Sports Netting Buying Guides & Installation Tips',
  description:
    'Expert guides and step-by-step tips for sports net installation, rooftop cricket cages, maintenance, and facility setup across Pakistan by Cereburum Sports.',
  alternates: {
    canonical: guidesUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: guidesUrl,
    siteName: 'Cereburum Sports',
    title: 'Sports Netting Buying Guides & Installation Tips | Cereburum Sports',
    description:
      'Expert guides and step-by-step tips for sports net installation, rooftop cricket cages, maintenance, and facility setup across Pakistan by Cereburum Sports.',
    images: [
      {
        url: '/images/home/1.jpg',
        width: 600,
        height: 600,
        alt: 'Sports netting guides and facility installation tips - Cereburum Sports',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sports Netting Buying Guides & Installation Tips | Cereburum Sports',
    description:
      'Expert guides and step-by-step tips for sports net installation, rooftop cricket cages, maintenance, and facility setup across Pakistan by Cereburum Sports.',
    images: ['/images/home/1.jpg'],
  },
};

function resolveFilter(value) {
  const filter = Array.isArray(value) ? value[0] : value;
  return filter && categories.some((category) => category.id === filter) ? filter : 'all';
}

export default async function GuidesPage({ searchParams }) {
  const params = await searchParams;
  const activeFilter = resolveFilter(params?.filter);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd(breadcrumbItems),
      {
        '@type': 'CollectionPage',
        '@id': `${guidesUrl}/#webpage`,
        url: guidesUrl,
        name: 'Sports Netting Guides & Installation Tips - Cereburum Sports',
        description: 'Educational articles and guides covering sports netting selection, cricket practice cage setups, maintenance, and installation advice.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: guides.length,
          itemListElement: guides.map((guide, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Article',
              '@id': absoluteUrl(`/guides/${guide.id}`),
              url: absoluteUrl(`/guides/${guide.id}`),
              headline: guide.title,
              description: guide.description || guide.desc || guide.subtitle,
              image: absoluteMediaUrl(guide.image),
              author: {
                '@type': 'Organization',
                name: 'Cereburum Sports',
              },
              publisher: {
                '@type': 'Organization',
                name: 'Cereburum Sports',
                logo: {
                  '@type': 'ImageObject',
                  url: absoluteUrl('/logo.png'),
                },
              },
            },
          })),
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ClientGuidesPage
        guides={guides}
        categories={categories}
        breadcrumbItems={breadcrumbItems}
        activeFilter={activeFilter}
      />
      <section className={`section-pad ${styles.resourceSection}`} aria-labelledby="buyer-guides-heading">
        <div className="container">
          <div className={styles.resourceHeader}>
            <p className={styles.resourceEyebrow}>Practical resources</p>
            <h2 id="buyer-guides-heading" className={`heading-md ${styles.resourceTitle}`}>Pricing, materials and rooftops</h2>
            <p className={styles.resourceIntro}>Explore netting guides, installation information and options for school sports grounds.</p>
          </div>
          <ul className={styles.resourceGrid}>
            {buyerGuides.map((guide) => (
              <li key={guide.slug}>
                <Link className={styles.resourceCard} href={`/guides/${guide.slug}`}>
                  <span className={styles.resourceType}>{guide.kicker} guide</span>
                  <span className={styles.resourceLinkTitle}>{guide.h1}</span>
                  <span className={styles.resourceAction}>Explore guide</span>
                </Link>
              </li>
            ))}
            <li>
              <Link className={styles.resourceCard} href="/services/cricket-net-installation-pakistan">
                <span className={styles.resourceType}>Installation</span>
                <span className={styles.resourceLinkTitle}>Cricket net installation across Pakistan</span>
                <span className={styles.resourceAction}>Explore service</span>
              </Link>
            </li>
            <li>
              <Link className={styles.resourceCard} href="/services/school-sports-ground-netting">
                <span className={styles.resourceType}>Schools</span>
                <span className={styles.resourceLinkTitle}>School sports ground netting</span>
                <span className={styles.resourceAction}>Explore service</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
