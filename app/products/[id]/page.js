import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { products, getProductById, productPageTitle } from '@/data/products';
import { catalogPages, getCatalogPage } from '@/data/catalogPages';
import { categoryPathFor } from '@/lib/productRoutes';
import { productHeadline, productSections, projectsForProduct } from '@/lib/productCopy';
import { editorialMetadata } from '@/components/EditorialPage';
import ProductCategoryPage from '../ProductCategoryPage';
import PriceNote from '@/components/PriceNote';
import SpecComparison from './SpecComparison';
import ProductImageGallery from './ProductImageGallery';
import { productInquiryMessage, whatsAppUrl } from '@/lib/whatsapp';
import { absoluteUrl, absoluteMediaUrl } from '@/lib/siteUrl';
import { breadcrumbJsonLd } from '@/components/Breadcrumbs';
import styles from './product-detail.module.css';

export async function generateStaticParams() {
  return [
    ...products.map((product) => ({ id: product.id })),
    ...catalogPages.map((page) => ({ id: page.slug })),
  ];
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const catalog = getCatalogPage(id);
  if (catalog) return editorialMetadata(catalog, `/products/${catalog.slug}`);
  const product = getProductById(id);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  const title = productPageTitle(product);
  const socialTitle = `${title} | Cereburum Sports`;
  const description = product.desc || `${product.title} supplied and installed across Pakistan by Cereburum Sports.`;
  const canonicalUrl = absoluteUrl(`/products/${product.id}`);
  const imageUrl = absoluteMediaUrl(product.image);

  const galleryUrls = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];
  const ogImages = (galleryUrls.length ? galleryUrls : [imageUrl]).map((url) => ({
    url: absoluteMediaUrl(url),
    width: 1200,
    height: 630,
    alt: product.imageAlt || `${product.title} - Cereburum Sports`,
  }));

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
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [ogImages[0]?.url || imageUrl],
    },
  };
}

function getRelatedProducts(product, limit = 3) {
  const others = products.filter((item) => item.id !== product.id);
  const sameGroup = others.filter((item) => item.filterGroup === product.filterGroup);

  if (sameGroup.length >= limit) {
    return { items: sameGroup.slice(0, limit), mixed: false };
  }

  const picked = new Set(sameGroup.map((item) => item.id));
  const rest = others.filter((item) => !picked.has(item.id));
  const featured = rest.filter((item) => item.tag);
  const filler = [...featured, ...rest.filter((item) => !item.tag)].slice(0, limit - sameGroup.length);

  return { items: [...sameGroup, ...filler], mixed: filler.length > 0 };
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const catalog = getCatalogPage(id);
  if (catalog) return <ProductCategoryPage category={catalog} />;
  const product = getProductById(id);

  if (!product) {
    notFound();
  }

  const { items: related, mixed: relatedIsMixed } = getRelatedProducts(product);
  const whatsappUrl = whatsAppUrl(productInquiryMessage(product));
  const galleryImages = product.images?.length ? product.images : product.image ? [product.image] : [];
  const imageAlt =
    product.imageAlt ||
    `${product.title} - ${product.subtitle} - Sports Net Manufacturer Pakistan | Cereburum Sports`;
  const productsFilterHref = categoryPathFor(product.filterGroup);
  const detailSections = productSections(product);
  const installedProjects = projectsForProduct(product);

  const productCanonicalUrl = absoluteUrl(`/products/${product.id}`);
  const productImageFullUrl = absoluteMediaUrl(product.image);
  const breadcrumbItems = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    {
      name: product.filterGroup || 'Sports Nets',
      href: categoryPathFor(product.filterGroup),
    },
    { name: product.title, href: `/products/${product.id}` },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd(breadcrumbItems),
      {
        '@type': 'Product',
        // TODO(owner): Add offers only when authoritative product pricing is available.
        '@id': `${productCanonicalUrl}#product`,
        url: productCanonicalUrl,
        name: product.title,
        description: product.desc,
        image: productImageFullUrl,
        brand: {
          '@type': 'Brand',
          name: 'Cereburum Sports',
        },
      },
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className={styles.hero} aria-label={`${product.title} product details`}>
        <div className={styles.heroBg} aria-hidden="true">
          <div className={styles.heroGrad} />
          <div className={styles.heroGrid} />
        </div>

        <div className="container">
          <nav className={styles.crumb} aria-label="Breadcrumb">
            <Link href="/products">Products</Link>
            <span aria-hidden="true">/</span>
            <Link href={productsFilterHref}>{product.filterGroup}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.title}</span>
          </nav>

          <div className={styles.layout}>
            {galleryImages.length > 0 ? (
              <ProductImageGallery images={galleryImages} alt={imageAlt} tag={product.tag} />
            ) : null}

            <div className={styles.contentPanel}>
              <div className={`${styles.headingBlock} animate-fade-in-up`}>
                <p className={styles.eyebrow}>{product.subtitle}</p>
                <h1 className={`display-md ${styles.title}`}>{productHeadline(product)}</h1>
                <p className={styles.desc}>{product.desc}</p>
              </div>

              <section className={styles.specsPanel} aria-labelledby="product-specifications-heading">
                <h2 className={styles.sectionTitle} id="product-specifications-heading">Specifications</h2>
                <div className={styles.specsGrid} role="table" aria-label={`${product.title} specifications`}>
                  {product.specs.map(({ label, value }) => (
                    <div key={label} className={styles.specItem} role="row">
                      <span className={styles.specLabel} role="rowheader">{label}</span>
                      <span className={styles.specValue} role="cell">{value}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section aria-labelledby="product-features-heading">
                <h2 className={styles.sectionTitle} id="product-features-heading">Key Features</h2>
                <ul className={styles.featureList} role="list">
                  {product.features.map((feature) => (
                    <li key={feature} className={styles.featureItem}>
                      <span className={styles.featureCheck} aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>

              <div className={styles.detailPanel}>
                {detailSections.map((section) => (
                  <section key={section.title} className={styles.detailSection}>
                    <h2 className={styles.detailTitle}>{section.title}</h2>
                    <p className={styles.detailText}>{section.body}</p>
                    {section.links?.length ? (
                      <ul className={styles.detailLinks} role="list">
                        {section.links.map((link) => (
                          <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                ))}

                {product.bestFor ? (
                  <section className={styles.detailSection}>
                    <h2 className={styles.detailTitle}>Best for</h2>
                    <p className={styles.detailText}>{product.bestFor}</p>
                  </section>
                ) : null}

                {product.differsFrom ? (
                  <section className={styles.detailSection}>
                    <h2 className={styles.detailTitle}>How it differs</h2>
                    <p className={styles.detailText}>{product.differsFrom}</p>
                  </section>
                ) : null}
              </div>

              {product.id === 'cricket-net-24' ? <PriceNote id="parachute24Panel" label="Indicative 100×10 ft Parachute 24 panel, excluding installation" /> : null}
              {product.id === 'cricket-net-36' ? <PriceNote id="parachute36Panel" label="Indicative 100×10 ft Parachute 36 panel, excluding installation" /> : null}

              {installedProjects.length ? (
                <section aria-labelledby="product-projects-heading">
                  <h2 className={styles.sectionTitle} id="product-projects-heading">Installed on these projects</h2>
                  <ul className={styles.projectLinks} role="list">
                    {installedProjects.map((project) => (
                      <li key={project.id}><Link href={`/works/${project.id}`}>{project.title}</Link></li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <SpecComparison productId={product.id} />

              <div className={styles.enquiry}>
                <div className={styles.enquiryCopy}>
                  <p className={styles.enquiryTitle}>Need this net for your ground?</p>
                  <p className={styles.enquiryText}>
                    Tell us the size, color, and location. We manufacture in Sialkot and deliver across Pakistan.
                  </p>
                </div>
                <div className={styles.ctaRow}>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn btn-whatsapp ${styles.ctaBtn}`}
                    aria-label={`Enquire on WhatsApp about ${product.title}`}
                  >
                    Enquire on WhatsApp
                  </a>
                  <Link
                    href={`/contact?product=${encodeURIComponent(product.id)}&service=custom-net#email-form-heading`}
                    className={`btn btn-outline ${styles.ctaBtn}`}
                  >
                    Request a Quote
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className={styles.relatedSection} aria-label="Related products">
          <div className="container">
            <div className={styles.relatedHeader}>
              <div>
                <span className="section-label">
                  {relatedIsMixed ? 'From our range' : `More in ${product.filterGroup}`}
                </span>
                <h2 className={`heading-lg ${styles.relatedTitle}`}>
                  {relatedIsMixed ? 'You May Also Like' : 'Related Products'}
                </h2>
              </div>
              <Link href={relatedIsMixed ? '/products' : productsFilterHref} className={styles.relatedLink}>
                {relatedIsMixed ? 'View all products' : `View all ${product.filterGroup}`} →
              </Link>
            </div>

            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <Link key={item.id} href={`/products/${item.id}`} className={styles.relatedCard}>
                  <div className={styles.relatedVisual}>
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        fill
                        className={styles.relatedImage}
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : null}
                  </div>
                  <div className={styles.relatedBody}>
                    <span className={styles.relatedSubtitle}>{item.subtitle}</span>
                    <span className={styles.relatedName}>{item.title}</span>
                    <span className={styles.relatedCta}>View product →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
