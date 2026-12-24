import { projects } from '../../../data/projects';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { absoluteUrl, absoluteMediaUrl } from '@/lib/siteUrl';
import Breadcrumbs, { breadcrumbJsonLd } from '@/components/Breadcrumbs';
import RelatedCards from '@/components/RelatedCards';
import styles from './project.module.css';
import ClientGallery from './ClientGallery';
import { locationForCity } from '@/data/locations';
import { getProductById } from '@/data/products';
import { projectUsesProduct } from '@/lib/productCopy';
import WatchLinks from '@/components/WatchLinks';
import { getWatchVideosForPath, withWatchLinks } from '@/data/watchVideos';

export async function generateStaticParams() {
  return projects.map((project) => ({
    id: project.id,
  }));
}

function getRelatedProjects(project, limit = 3) {
  const others = projects.filter((item) => item.id !== project.id);
  const sameCategory = others.filter((item) => item.category === project.category);

  if (sameCategory.length >= limit) {
    return { items: sameCategory.slice(0, limit), mixed: false };
  }

  const picked = new Set(sameCategory.map((item) => item.id));
  const rest = others.filter((item) => !picked.has(item.id));
  return {
    items: [...sameCategory, ...rest].slice(0, limit),
    mixed: rest.length > 0 && sameCategory.length < limit,
  };
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const project = projects.find((p) => p.id === resolvedParams.id);

  if (!project) {
    return { title: 'Project Not Found' };
  }

  const title = project.title;
  const socialTitle = `${project.title} | Cereburum Sports`;
  const description = project.desc || `${project.title} sports netting project installed in ${project.location || 'Pakistan'} by Cereburum Sports.`;
  const canonicalUrl = absoluteUrl(`/works/${project.id}`);
  const imageUrl = absoluteMediaUrl(project.coverImage);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_PK',
      url: canonicalUrl,
      siteName: 'Cereburum Sports',
      title: socialTitle,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: project.coverImageAlt || `${project.title} - ${project.category || 'Sports Netting'} in ${project.location || 'Pakistan'} | Cereburum Sports`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProjectPage({ params }) {
  const resolvedParams = await params;
  const project = projects.find((p) => p.id === resolvedParams.id);

  if (!project) {
    notFound();
  }

  const canonicalUrl = absoluteUrl(`/works/${project.id}`);
  const imageUrl = absoluteMediaUrl(project.coverImage);
  const categoryHref = project.category
    ? `/works?filter=${encodeURIComponent(project.category)}`
    : '/works';
  const breadcrumbItems = [
    { name: 'Home', href: '/' },
    { name: 'Projects', href: '/works' },
    ...(project.category
      ? [{ name: project.category, href: categoryHref }]
      : []),
    { name: project.title, href: `/works/${project.id}` },
  ];

  const { items: related, mixed: relatedIsMixed } = getRelatedProjects(project);
  const city = (project.location || 'Pakistan').split(',')[0].trim();
  const cityPage = locationForCity(city);
  const nettingGrades = ['cricket-net-72', 'cricket-net-66', 'cricket-net-36', 'cricket-net-24', 'cricket-net-12']
    .map(getProductById)
    .filter((product) => product && projectUsesProduct(project, product));
  const planningLinks = [
    cityPage ? { href: `/locations/${cityPage.slug}`, label: `Installation in ${cityPage.city}` } : null,
    project.id === 'bloomfield-hall-school-khariyan' ? { href: '/services/school-sports-ground-netting', label: 'School sports ground netting' } : null,
    { href: '/services/cricket-net-installation-pakistan', label: 'Cricket net installation' },
  ].filter(Boolean);
  const projectDetails = [
    ['Client type', project.clientType],
    ['Challenge', project.challenge],
    ['Solution', project.solution],
    ['Frame', project.frame],
    ['Timeline', project.timeline],
  ].filter(([, value]) => typeof value === 'string' && value.trim());

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd(breadcrumbItems),
      {
        '@type': 'CreativeWork',
        '@id': `${canonicalUrl}#work`,
        name: project.title,
        description: project.desc,
        image: imageUrl,
        genre: project.category || 'Sports Netting Installation',
        dateCreated: project.dateCreated,
        locationCreated: {
          '@type': 'Place',
          name: project.location || 'Pakistan',
          address: {
            '@type': 'PostalAddress',
            addressLocality: city,
            addressCountry: 'PK',
          },
        },
        creator: {
          '@type': 'Organization',
          name: 'Cereburum Sports',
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

      <section className={styles.heroSection}>
        <div className={styles.heroBg} aria-hidden="true">
          {project.coverImage ? (
            <Image
              src={project.coverImage}
              alt={
                project.coverImageAlt ||
                `${project.title} - ${project.category || 'Sports Ground Netting'} Installation in ${project.location || 'Pakistan'} | Cereburum Sports`
              }
              fill
              className={styles.heroImage}
              priority
            />
          ) : (
            <div style={{ background: project.gradient, width: '100%', height: '100%', opacity: 0.4 }} />
          )}
          <div className={styles.heroGradient} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <Breadcrumbs items={breadcrumbItems} />

          <div className={styles.heroContent}>
            <div className={styles.metaRow}>
              <span className={styles.categoryBadge}>{project.category}</span>
              <span className={styles.yearText}>{project.year}</span>
            </div>
            <h1 className={`display-md ${styles.title} animate-fade-in-up`}>{project.title}</h1>
            <p className={`${styles.desc} animate-fade-in`}>{project.desc}</p>

            <div className={styles.highlightsRow}>
              {project.highlights.map((h, i) => (
                <span key={i} className={styles.highlightItem}>
                  <span className={styles.highlightDot} />
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.gallerySection}>
        <div className="container">
          <h2 className="heading-md" style={{ color: 'var(--text-primary)' }}>Project Gallery</h2>
          <ClientGallery media={withWatchLinks(project.media)} projectTitle={project.title} />
          <WatchLinks videos={getWatchVideosForPath(`/works/${project.id}`)} heading="Project videos" />
          <section className={styles.nettingPanel} aria-labelledby="netting-used-heading">
            <div>
              <h2 id="netting-used-heading">Netting used</h2>
              {project.netSpec && !project.nettingUses && !nettingGrades.some((grade) => grade.title === project.netSpec) ? (
                <p>{project.netSpec}</p>
              ) : null}
              {!nettingGrades.length && !project.netSpec ? <p>The netting grade is unspecified for this project.</p> : null}
            </div>
            {nettingGrades.length ? (
              <ul role="list" className={styles.nettingLinks}>
                {nettingGrades.map((grade) => {
                  const use = project.nettingUses?.[grade.id];
                  const specs = grade.specs.filter(({ label }) => label === 'Mesh Size' || label === 'Gauge');
                  return (
                    <li key={grade.id}>
                      <Link href={`/products/${grade.id}`} className={styles.nettingCard}>
                        {grade.image ? (
                          <div className={styles.nettingVisual}>
                            <Image src={grade.image} alt="" fill sizes="(max-width: 599px) 360px, 420px" />
                          </div>
                        ) : null}
                        <div className={styles.nettingCardBody}>
                          {use ? <span className={styles.nettingUse}>{use}</span> : null}
                          <h3>{grade.title}</h3>
                          {grade.aliases?.length ? <span className={styles.nettingAlias}>Also known as {grade.aliases.join(', ')}</span> : null}
                          {specs.length ? (
                            <dl className={styles.nettingSpecs}>
                              {specs.map(({ label, value }) => (
                                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                              ))}
                            </dl>
                          ) : null}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Link href="/products" className={styles.nettingLink}>Browse netting grades</Link>
            )}
          </section>
          <section className={styles.planningPanel} aria-labelledby="ground-planning-heading">
            <div className={styles.planningCopy}>
              <h2 id="ground-planning-heading">Planning a ground of your own?</h2>
              <p>Tell us about your space and installation requirements.</p>
              <Link href="/contact?service=installation#email-form-heading" className="btn btn-primary">
                Discuss your installation
              </Link>
            </div>
            <Image
              src="/images/project_hero/ground-planning.webp"
              alt="Cricket ground planning diagram showing the practice strip, net enclosure, entrance and measurement guides"
              width={1536}
              height={1024}
              sizes="(max-width: 599px) calc(100vw - 40px), (max-width: 767px) calc(100vw - 56px), (max-width: 1360px) 54vw, 680px"
              quality={90}
              className={styles.planningImage}
            />
          </section>
          <section className={styles.projectEnquiry} aria-labelledby="similar-ground-heading">
            <div className={styles.enquiryCopy}>
              <h2 id="similar-ground-heading">Planning a similar ground in {city}?</h2>
              <p>We manufacture sports nets in Sialkot and install where site conditions allow. Use this project’s dimensions and netting as a starting point for your ground.</p>
              <Link href="/contact?service=installation#email-form-heading" className="btn btn-outline">
                Discuss this ground
              </Link>
            </div>
            <div className={styles.enquiryResources}>
              <h3>Installation resources</h3>
              <ul role="list">
                {planningLinks.map((link) => (
                  <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </section>

      {(projectDetails.length > 0 || project.clientQuote) ? (
        <section className={styles.caseStudy} aria-label="Project details">
          <div className="container">
            <h2 className="heading-md" style={{ color: 'var(--white)' }}>Project details</h2>
            {projectDetails.length > 0 ? (
              <div className={styles.caseStudyGrid}>
                {projectDetails.map(([label, value]) => (
                  <div key={label}>
                    <p className={styles.caseLabel}>{label}</p>
                    <p className={styles.caseText}>{value}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {project.clientQuote ? (
              <blockquote className={styles.caseQuote}>
                <p>{project.clientQuote}</p>
              </blockquote>
            ) : null}
          </div>
        </section>
      ) : null}

      <RelatedCards
        id="related-projects"
        label={relatedIsMixed ? 'More projects' : `More in ${project.category}`}
        title={relatedIsMixed ? 'Related Installations' : 'Similar Projects'}
        viewAllHref={relatedIsMixed ? '/works' : categoryHref}
        viewAllLabel={relatedIsMixed ? 'View all projects' : `Browse ${project.category.toLowerCase()} projects`}
        ariaLabel="Related projects"
        items={related.map((item) => ({
          id: item.id,
          href: `/works/${item.id}`,
          image: item.coverImage,
          imageAlt: item.coverImageAlt || item.title,
          eyebrow: relatedIsMixed ? [item.category, item.year].filter(Boolean).join(' · ') : item.year,
          name: item.title,
          cta: 'View project',
        }))}
      />
    </>
  );
}
