import { projects } from '@/data/projects';
import RelatedCards from '@/components/RelatedCards';
import { products } from '@/data/products';
import { locations } from '@/data/locations';
import { absoluteUrl } from '@/lib/siteUrl';
import { absoluteOgImageUrl } from '@/lib/ogImage';
import { buyerGraph } from '@/lib/buyerSchema';
import BuyerArticle from '@/components/BuyerArticle';
import styles from '@/components/buyer.module.css';

const editorialHeroes = {
  'cricket-net-price-pakistan': {
    src: '/images/project_hero/project_hero_01.webp',
    alt: 'Enclosed cricket practice lane with grass and overhead netting',
    position: 'center 56%',
  },
  'cricket-arena-cost-pakistan': {
    src: '/images/guide_hero/guide_hero_01.webp',
    alt: 'Steel support frame for a sports netting enclosure',
    position: 'center 48%',
  },
  'cricket-net-materials': {
    src: '/images/guide_hero/guide_hero_06.webp',
    alt: 'Close-up of white mesh tied to a perimeter cable',
    position: 'center 42%',
  },
  'rooftop-cricket-practice-net': {
    src: '/images/project_hero/project_hero_03.webp',
    alt: 'Overhead netting in a walled practice area',
    position: 'center 42%',
  },
  'cricket-net-installation-pakistan': {
    src: '/images/guide_hero/guide_hero_04.webp',
    alt: 'Sports netting draped from scaffolding during installation',
    position: '62% 50%',
  },
  'school-sports-ground-netting': {
    src: '/images/project_hero/project_hero_02.webp',
    alt: 'Floodlit turf field surrounded by tall sports netting',
    position: 'center 68%',
  },
};

const editorialProjects = {
  'cricket-net-price-pakistan': ['cricket-pitch-layyah', 'roof-top-net-sialkot', 'cricket-arena-mirpur'],
  'cricket-arena-cost-pakistan': ['cricket-arena-nowshera', 'cricket-arena-mirpur', 'cricket-arena-sialkot-cant'],
  'cricket-net-materials': ['cricket-arena-mirpur', 'bloomfield-hall-school-khariyan', 'roof-top-net-sialkot'],
  'rooftop-cricket-practice-net': ['roof-top-net-sialkot', 'roof-top-net-sialkot-daska-road', 'house-roof-top-net-sialkot'],
  'cricket-net-installation-pakistan': ['sports-complex-peshawar', 'cricket-pitch-bharth-sialkot', 'futsal-ground-fast-islamabad'],
  'school-sports-ground-netting': ['bloomfield-hall-school-khariyan', 'futsal-ground-fast-islamabad'],
};

function specValue(product, label) {
  return product.specs?.find((spec) => spec.label === label)?.value || '—';
}

function GradeTable() {
  const grades = products.filter((product) => product.filterGroup === 'Cricket');
  return (
    <section className={styles.section}>
      <h2>Published grades</h2>
      <div className={styles.tableWrap}>
        <table>
          <caption>Gauge, mesh and finish taken from the product pages.</caption>
          <thead>
            <tr>
              <th scope="col">Grade</th>
              <th scope="col">Material</th>
              <th scope="col">Mesh</th>
              <th scope="col">Gauge</th>
              <th scope="col">Weather</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((product) => (
              <tr key={product.id}>
                <th scope="row">{product.title}</th>
                <td>{specValue(product, 'Material')}</td>
                <td>{specValue(product, 'Mesh Size')}</td>
                <td>{specValue(product, 'Gauge')}</td>
                <td>{specValue(product, 'Weather Resistance')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function editorialOgImage(page, path) {
  const hero = editorialHeroes[page.slug];
  if (hero?.src) {
    return { url: absoluteOgImageUrl(hero.src), alt: hero.alt || page.title };
  }

  if (page.filterGroup) {
    const product = products.find((item) => item.filterGroup === page.filterGroup && item.image);
    if (product?.image) {
      return { url: absoluteOgImageUrl(product.image), alt: product.imageAlt || page.title };
    }
  }

  if (path.startsWith('/locations/')) {
    const location = locations.find((item) => item.slug === page.slug);
    const project = location?.projectIds
      ?.map((id) => projects.find((item) => item.id === id))
      .find((item) => item?.coverImage);
    if (project?.coverImage) {
      return {
        url: absoluteOgImageUrl(project.coverImage),
        alt: project.coverImageAlt || `${page.title} - Cereburum Sports`,
      };
    }
  }

  return {
    url: absoluteOgImageUrl('/images/home/1.jpg'),
    alt: 'Cereburum Sports sports netting manufactured in Sialkot',
  };
}

export function editorialMetadata(page, path) {
  const url = absoluteUrl(path);
  const socialTitle = `${page.title} | Cereburum Sports`;
  const image = editorialOgImage(page, path);
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'en_PK',
      url,
      siteName: 'Cereburum Sports',
      title: socialTitle,
      description: page.description,
      images: [{ url: image.url, width: 1200, height: 630, alt: image.alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: page.description,
      images: [image.url],
    },
  };
}

export default function EditorialPage({ page, breadcrumbs }) {
  const relatedProjects = (editorialProjects[page.slug] || [])
    .map((id) => projects.find((project) => project.id === id))
    .filter(Boolean);
  const url = absoluteUrl(breadcrumbs[breadcrumbs.length - 1].href);
  const jsonLd = buyerGraph({
    url,
    name: page.h1,
    description: page.description,
    breadcrumbs,
    faqs: page.faqs,
    serviceName: page.serviceName,
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BuyerArticle
        breadcrumbItems={breadcrumbs}
        kicker={page.kicker}
        title={page.h1}
        lede={page.lede}
        sections={page.sections}
        faqs={page.faqs}
        priceRows={page.priceRows}
        heroImage={editorialHeroes[page.slug]}
      >
        {page.showGradeTable ? <GradeTable /> : null}
      </BuyerArticle>
      <RelatedCards
        title="Related installations"
        viewAllHref="/works"
        viewAllLabel="View all projects"
        items={relatedProjects.map((project) => ({
          id: project.id,
          href: `/works/${project.id}`,
          image: project.coverImage,
          imageAlt: project.coverImageAlt,
          name: project.title,
          eyebrow: project.type,
          cta: 'View project',
        }))}
      />
    </>
  );
}
