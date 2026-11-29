import Link from 'next/link';
import FaqDetails from '@/components/FaqDetails';
import { PriceTable } from '@/components/PriceNote';
import { products } from '@/data/products';
import { buyerGraph } from '@/lib/buyerSchema';
import { absoluteUrl } from '@/lib/siteUrl';
import ClientProductsPage from './ClientProductsPage';
import styles from './products.module.css';

export default function ProductCategoryPage({ category }) {
  const path = `/products/${category.slug}`;
  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: category.h1, href: path },
  ];
  const jsonLd = buyerGraph({
    url: absoluteUrl(path),
    name: category.h1,
    description: category.description,
    breadcrumbs,
    faqs: category.faqs,
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ClientProductsPage
        products={products}
        breadcrumbItems={breadcrumbs}
        title={category.h1}
        activeFilter={category.filterGroup}
      >
        <div className={`section-pad ${styles.categoryNotes}`}>
          <div className="container">
            <div className={styles.categoryGuide}>
              <div className={styles.categoryIntro}>
                {category.lede.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              {category.sections.map((section) => (
                <section key={section.heading} className={styles.categoryTopic}>
                  <h2>{section.heading}</h2>
                  <div>
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    {section.links?.length ? (
                      <ul className={styles.categoryLinks} role="list">
                        {section.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
                      </ul>
                    ) : null}
                  </div>
                </section>
              ))}
              {category.priceRows?.length ? (
                <div className={styles.categoryPrices}><PriceTable rows={category.priceRows} /></div>
              ) : null}
            </div>
          </div>
        </div>
        {category.faqs.length ? (
          <section className={`section-pad ${styles.categoryFaq}`} aria-labelledby="buyer-faq-heading">
            <div className={`container ${styles.categoryFaqLayout}`}>
              <h2 id="buyer-faq-heading">Questions</h2>
              <FaqDetails faqs={category.faqs} linkListClassName={styles.categoryLinks} />
            </div>
          </section>
        ) : null}
      </ClientProductsPage>
    </>
  );
}
