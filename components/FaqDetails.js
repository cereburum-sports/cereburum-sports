import Link from 'next/link';
import styles from './FaqDetails.module.css';

export default function FaqDetails({ faqs, linkListClassName }) {
  return (
    <div className={styles.faqItems}>
      {faqs.map((faq, index) => (
        <details key={faq.id} className={styles.faqItem} open={index === 0}>
          <summary>
            <span>{faq.q}</span>
            <span className={styles.faqToggle} aria-hidden="true" />
          </summary>
          <div className={styles.faqAnswer}>
            <p>{faq.a}</p>
            {faq.links?.length ? (
              <ul className={linkListClassName} role="list">
                {faq.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
              </ul>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  );
}
