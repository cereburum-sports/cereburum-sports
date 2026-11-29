import ClientProductsPage from './ClientProductsPage';
import ProductCategoryPage from './ProductCategoryPage';
import { getCatalogPageForGroup } from '@/data/catalogPages';
import { products } from '@/data/products';
import { categoryPathFor } from '@/lib/productRoutes';
import { absoluteUrl, absoluteMediaUrl } from '@/lib/siteUrl';
import { breadcrumbJsonLd } from '@/components/Breadcrumbs';
import { editorialMetadata } from '@/components/EditorialPage';

const productsUrl = absoluteUrl('/products');
const breadcrumbItems = [
  { name: 'Home', href: '/' },
  { name: 'Products', href: '/products' },
];

export async function generateMetadata({ searchParams }) {
  const category = categoryFromParams(await searchParams);
  if (category) return editorialMetadata(category, categoryPathFor(category.filterGroup));
  const description = 'Standard sizes and custom sizes of cricket, football, futsal, badminton and hockey nets, manufactured in Sialkot and installed across Pakistan.';
  return {
  title: 'Sports Nets Catalog & Netting Solutions in Pakistan',
  description,
  alternates: {
    canonical: productsUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: productsUrl,
    siteName: 'Cereburum Sports',
    title: 'Sports Nets Catalog & Netting Solutions in Pakistan | Cereburum Sports',
    description,
    images: [
      {
        url: '/images/home/1.jpg',
        width: 600,
        height: 600,
        alt: 'Sports Nets Catalog and Custom Netting Solutions - Cereburum Sports',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sports Nets Catalog & Netting Solutions in Pakistan | Cereburum Sports',
    description,
    images: ['/images/home/1.jpg'],
  },
  };
}

function categoryFromParams(params) {
  const filter = params?.filter;
  return getCatalogPageForGroup(Array.isArray(filter) ? filter[0] : filter);
}

export default async function ProductsPage({ searchParams }) {
  const category = categoryFromParams(await searchParams);
  if (category) return <ProductCategoryPage category={category} />;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd(breadcrumbItems),
      {
        '@type': 'ItemList',
        name: 'Sports Net Catalog - Cereburum Sports',
        description: 'High-durability sports nets, cricket net installation, and barrier netting in Pakistan.',
        url: productsUrl,
        numberOfItems: products.length,
        itemListElement: products.map((product, index) => {
          const productUrl = absoluteUrl(`/products/${product.id}`);
          return {
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Product',
              '@id': productUrl,
              url: productUrl,
              name: product.title || product.name,
              description: product.desc || product.description,
              image: absoluteMediaUrl(product.image),
              brand: {
                '@type': 'Brand',
                name: 'Cereburum Sports',
              },
            },
          };
        }),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ClientProductsPage
        products={products}
        breadcrumbItems={breadcrumbItems}
      />
    </>
  );
}
