import { getCatalogPageForGroup } from '@/data/catalogPages';

export function categoryPathFor(group) {
  if (!group || group === 'All') return '/products';
  const category = getCatalogPageForGroup(group);
  return category ? `/products/${category.slug}` : `/products?filter=${encodeURIComponent(group)}`;
}
