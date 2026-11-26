import type { ApiProductDetail, ProductVariant, Review } from '../pages/ProductDetail';
import { SITE_URL } from './seoUrls.js';
import { returnPolicyId, shippingPolicyId } from './merchantPolicySeo.js';
import { productPhoto, productPhotos, publicCatalogueImage } from './productImages.js';
import { productLocations } from './productLocations.js';

export function defaultProductVariant(product: ApiProductDetail) {
  return product.variants.find(variant => variant.in_stock) || product.variants[0] || null;
}

export function publicProductReviews(product: ApiProductDetail): Review[] {
  // These are the same approved reviews already returned to the public product page.
  return (product.reviews || []).filter(review => review.user_name?.trim() && Number.isFinite(Number(review.rating)) &&
    Number(review.rating) >= 1 && Number(review.rating) <= 5 && (review.comment?.trim() || review.title?.trim()));
}

export function productMetaDescription(product: ApiProductDetail) {
  const plain = (value: string) => value.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
  const distinctive = (product.description || '').split(/\n+/).map(plain)
    .find(line => line.length > 35 && line.toLowerCase() !== product.name.toLowerCase());
  if (!distinctive) return `Shop ${product.name} at Rastlina. Explore the current plant, pot, price and care information, with delivery across India.`;
  const suffix = ' Shop at Rastlina.';
  if (distinctive.length + suffix.length <= 158) return distinctive + suffix;
  if (distinctive.length <= 158) return distinctive;
  const words = distinctive.slice(0, 155).replace(/\s+\S*$/, '').replace(/[,:;\s]+$/, '');
  return `${words}…`;
}

export function productSeo(product: ApiProductDetail, variant: ProductVariant | null = defaultProductVariant(product)) {
  const path = `/product/${encodeURIComponent(product.slug)}`;
  const price = Number(variant?.final_price ?? product.price);
  const inStock = variant ? variant.in_stock : product.in_stock;
  const description = productMetaDescription(product);
  const images = productPhotos(product.images).map(image => publicCatalogueImage(image.image)).filter(Boolean);
  const primaryImage = productPhoto(product.images)?.image;
  const reviews = publicProductReviews(product);
  const title = `Buy ${product.name} Online in India | Rastlina`;
  const schema = {
    '@context': 'https://schema.org', '@type': 'Product',
    '@id': `${SITE_URL}${path}#product`, name: product.name, sku: product.sku,
    description: [product.description, productLocations(product)].filter(Boolean).join('\n'), image: images,
    brand: { '@type': 'Brand', name: 'Rastlina' },
    ...(Number.isFinite(price) && price >= 0 ? { offers: {
      '@type': 'Offer', url: `${SITE_URL}${path}`, priceCurrency: 'INR', price,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Rastlina Nature Hub Private Limited' },
      shippingDetails: { '@type': 'OfferShippingDetails', hasShippingService: { '@id': shippingPolicyId } },
      hasMerchantReturnPolicy: { '@id': returnPolicyId },
    } } : {}),
    ...(product.review_count > 0 && product.average_rating >= 1 && product.average_rating <= 5 ? {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(product.average_rating), reviewCount: Number(product.review_count) },
    } : {}),
    ...(reviews.length ? { review: reviews.map(review => ({
      '@type': 'Review', author: { '@type': 'Person', name: review.user_name.trim() },
      reviewRating: { '@type': 'Rating', ratingValue: Number(review.rating), bestRating: 5, worstRating: 1 },
      ...(review.title?.trim() ? { name: review.title.trim() } : {}),
      ...(review.comment?.trim() ? { reviewBody: review.comment.trim() } : {}),
      ...(/^\d{4}-\d{2}-\d{2}/.test(review.date || '') ? { datePublished: review.date.slice(0, 10) } : {}),
    })) } : {}),
  };
  return {
    title: title.length <= 70 ? title : `Buy ${product.name} | Rastlina`, description,
    path, image: primaryImage, price, inStock,
    schema: [schema, {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_URL}/shop` },
        { '@type': 'ListItem', position: 3, name: product.name, item: `${SITE_URL}${path}` },
      ],
    }],
  };
}
