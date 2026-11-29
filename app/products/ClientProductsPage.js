import Link from 'next/link';
import Image from 'next/image';
import { productFilterGroups } from '@/data/products';
import { categoryPathFor } from '@/lib/productRoutes';
import PageHero from '@/components/PageHero';
import { preloadHeroImage } from '@/lib/heroImage';
import styles from './products.module.css';

export const productHeroPhotos = [
  { src: '/images/product_hero/product_hero_01.webp', responsive: true, alt: 'White square-mesh sports net on a dark background', position: 'center' },
  { src: '/images/product_hero/product_hero_02.webp', alt: 'Close-up of a knotted diamond-mesh net', position: 'center' },
  { src: '/images/product_hero/product_hero_03.webp', alt: 'Fine square-mesh net with knotted intersections', position: 'center' },
  { src: '/images/product_hero/product_hero_04.webp', alt: 'Thick braided netting with square openings', position: 'center' },
  { src: '/images/product_hero/product_hero_05.webp', alt: 'Close-up of a thick white net with evenly spaced square openings', position: 'center' },
];

export default function ClientProductsPage({ products, breadcrumbItems, title = 'Sports nets', activeFilter = 'All', children }) {
  preloadHeroImage(productHeroPhotos[0]);
  const filteredProducts =
    activeFilter === 'All'
      ? products
      : products.filter((product) => product.filterGroup === activeFilter);

  return (
    <>
      <PageHero
        title={title}
        description="Cricket practice nets, goal nets and custom barriers. Find the right material and mesh for your ground, court or rooftop."
        photos={productHeroPhotos}
        breadcrumbItems={breadcrumbItems}
      >
        <ul className={styles.filterRow} aria-label="Product categories">
          {productFilterGroups.map((opt) => (
            <li key={opt}>
              <Link
                scroll={false}
                href={categoryPathFor(opt)}
                className={`${styles.filterPill} ${opt === activeFilter ? styles.filterActive : ''}`}
                aria-current={opt === activeFilter ? 'page' : undefined}
              >
                {opt}
              </Link>
            </li>
          ))}
        </ul>
      </PageHero>

      {activeFilter === 'All' && (
        <section className="section-pad" style={{ paddingBottom: 0 }} aria-labelledby="catalog-intro-heading">
          <div className="container">
            {/* TODO(owner): confirm volleyball before adding it to this list. */}
            <h2 id="catalog-intro-heading" className="heading-md">Standard sizes and custom sizes</h2>
            <p className="body-md" style={{ maxWidth: '68ch', marginTop: '12px' }}>
              Manufactured in Sialkot. This catalog lists cricket, football, futsal, badminton and hockey nets.
              Quotes depend on size, material and structure. <Link href="/guides/cricket-net-price-pakistan">See how pricing works</Link> or ask for a <Link href="/products/custom">custom size</Link>.
            </p>
          </div>
        </section>
      )}

      <section className={`section-pad ${styles.productsSection}`} aria-label="Products list">
        <div className="container">
          <div className={styles.productsGrid}>
            {filteredProducts.map((product, i) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className={styles.productCardLink}
              >
                <article
                  id={product.id}
                  className={`${styles.productCard} reveal`}
                  style={{ '--reveal-delay': `${(i % 3) * 50}ms` }}
                >
                  <div className={styles.productVisual}>
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={
                          product.imageAlt ||
                          `${product.title} - ${product.subtitle || product.filterGroup || 'Sports Netting'} Manufacturer Pakistan | Cereburum Sports`
                        }
                        fill
                        className={styles.productImage}
                        sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, (max-width: 1359px) 33vw, 403px"
                      />
                    ) : (
                      <div className={styles.placeholderVisual}>
                        <span className={styles.placeholderText}>Image Coming Soon</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.cardHeader}>
                    <div className={styles.cardHeaderLeft}>
                      <div>
                        <p className={`label ${styles.cardSubtitle}`}>{product.subtitle}</p>
                        <h2 className={`heading-lg ${styles.cardTitle}`}>{product.title}</h2>
                      </div>
                    </div>
                    {product.tag ? (
                      <span className={`${styles.cardTag} ${styles[`tag-${product.tagColor}`]}`}>
                        {product.tag}
                      </span>
                    ) : null}
                  </div>

                  <div className={styles.specsGrid} role="table" aria-label={`${product.title} specifications`}>
                    {product.specs.slice(0, 4).map(({ label, value }) => (
                      <div key={label} className={styles.specItem} role="row">
                        <span className={`label ${styles.specLabel}`} role="rowheader">
                          {label}
                        </span>
                        <span className={`body-sm ${styles.specValue}`} role="cell">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <span className={styles.viewDetails}>View details →</span>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
      {children}
    </>
  );
}
