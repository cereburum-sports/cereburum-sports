import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import { PriceTable } from '@/components/PriceNote';
import PageHero from '@/components/PageHero';
import styles from './buyer.module.css';

export default function BuyerArticle({
  breadcrumbItems,
  kicker,
  title,
  lede = [],
  sections = [],
  faqs = [],
  priceRows = [],
  heroImage,
  children,
}) {
  return (
    <article className={styles.page}>
      {heroImage ? (
        <PageHero
          title={title}
          description={lede.join(' ')}
          image={heroImage.src}
          imageAlt={heroImage.alt}
          imagePosition={heroImage.position}
          breadcrumbItems={breadcrumbItems}
        />
      ) : (
        <header className={styles.hero}>
          <div className="container">
            <Breadcrumbs items={breadcrumbItems} />
            {kicker ? <p className="section-label">{kicker}</p> : null}
            <h1 className={styles.title}>{title}</h1>
            {lede.map((paragraph) => (
              <p key={paragraph} className={styles.lede}>{paragraph}</p>
            ))}
          </div>
        </header>
      )}
      <div className={`container ${styles.body}`}>
        {sections.map((section) => (
          <section key={section.heading || section.title} className={styles.section}>
            <h2>{section.heading || section.title}</h2>
            {(section.paragraphs || (section.body ? [section.body] : [])).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.links?.length ? (
              <ul className={styles.links}>
                {section.links.map((link) => (
                  <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
        <PriceTable rows={priceRows} wrapperClassName={styles.tableWrap} />
        {children}
        {faqs.length ? (
          <section className={styles.faq} aria-labelledby="buyer-faq-heading">
            <h2 id="buyer-faq-heading">Questions</h2>
            <dl>
              {faqs.map((faq) => (
                <div key={faq.q}>
                  <dt>{faq.q}</dt>
                  <dd>
                    <p>{faq.a}</p>
                    {faq.links?.length ? (
                      <ul className={styles.links}>
                        {faq.links.map((link) => (
                          <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
                        ))}
                      </ul>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
      </div>
    </article>
  );
}
