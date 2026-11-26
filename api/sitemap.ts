type Product = {
  slug: string;
  category_slug?: string;
  main_category_slug?: string;
  space_tags?: Array<{ slug?: string }>;
  images?: Array<{ image: string; is_primary?: boolean }>;
};

import { roomCollections } from '../src/lib/collectionSeo.js';
import { productPhotos, publicCatalogueImage } from '../src/lib/productImages.js';

type ResponseLike = {
  setHeader(name: string, value: string): void;
  status(code: number): ResponseLike;
  send(body: string): void;
};

const SITE_URL = 'https://www.rastlina.com';
const PRODUCT_API_URL = 'https://api.rastlina.com/api/store/products/';

function xmlEscape(value: string) {
  return value.replace(/[<>&'"]/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  })[character] || character);
}

function urlEntry(path: string, changefreq: string, priority: string, images: string[] = []) {
  return `<url><loc>${SITE_URL}${path}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority>${images.map(image => `<image:image><image:loc>${xmlEscape(image)}</image:loc></image:image>`).join('')}</url>`;
}

export default async function handler(_: unknown, response: ResponseLike) {
  try {
    const products: Product[] = [];
    const visited = new Set<string>();
    let next: string | null = PRODUCT_API_URL;
    while (next) {
      const url = new URL(next, PRODUCT_API_URL);
      if (url.origin !== 'https://api.rastlina.com' || url.pathname !== '/api/store/products/' || visited.has(url.href) || visited.size >= 50) throw new Error('Invalid catalogue pagination');
      visited.add(url.href);
      const productResponse = await fetch(url.href, { signal: AbortSignal.timeout(20000) });
      if (!productResponse.ok) throw new Error(`Product API returned ${productResponse.status}`);
      const data = await productResponse.json();
      const page = Array.isArray(data) ? data : data.results;
      if (!Array.isArray(page)) throw new Error('Incomplete product catalogue');
      products.push(...page);
      next = Array.isArray(data) ? null : data.next || null;
    }
    const staticEntries = [
      urlEntry('/', 'weekly', '1.0'),
      urlEntry('/shop', 'daily', '0.9'),
      urlEntry('/bulk', 'monthly', '0.5'),
      urlEntry('/about', 'monthly', '0.5'),
      urlEntry('/blog/1', 'monthly', '0.6'),
      urlEntry('/blog/2', 'monthly', '0.6'),
      urlEntry('/blog/3', 'monthly', '0.6'),
      urlEntry('/blog/4', 'monthly', '0.6'),
      urlEntry('/blog/5', 'monthly', '0.6'),
      urlEntry('/shipping-policy', 'yearly', '0.3'),
      urlEntry('/returns-refund-policy', 'yearly', '0.3'),
      urlEntry('/privacy-policy', 'yearly', '0.3'),
      urlEntry('/terms-and-conditions', 'yearly', '0.3'),
      urlEntry('/replacement-policy', 'yearly', '0.3'),
    ];
    const productBySlug = new Map(products.filter(product => typeof product.slug === 'string' && product.slug.length > 0).map(product => [product.slug, product]));
    const productEntries = [...productBySlug].map(([slug, product]) => {
      const images = productPhotos(Array.isArray(product.images) ? product.images : []).map(photo => publicCatalogueImage(photo.image)).filter((image): image is string => !!image);
      return urlEntry(`/product/${xmlEscape(encodeURIComponent(slug))}`, 'weekly', '0.8', images);
    });
    const categoryEntries = [...new Set(products.map(product => product.category_slug).filter((slug): slug is string => typeof slug === 'string' && /^[a-zA-Z0-9-]+$/.test(slug)))].map(slug =>
      urlEntry(`/shop?category=${encodeURIComponent(slug)}`, 'weekly', '0.7'),
    );
    const roomEntries = Object.keys(roomCollections).filter(room => products.some(product => product.space_tags?.some(tag => tag.slug === room)))
      .map(room => urlEntry(`/shop?space=${encodeURIComponent(room)}`, 'weekly', '0.7'));
    const comboEntries = products.some(product => product.main_category_slug === 'combos-bundles')
      ? [urlEntry('/shop?main_category=combos-bundles', 'weekly', '0.7')] : [];

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${[...staticEntries, ...categoryEntries, ...roomEntries, ...comboEntries, ...productEntries].join('')}</urlset>`;
    response.setHeader('Content-Type', 'application/xml; charset=utf-8');
    response.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    response.status(200).send(sitemap);
  } catch {
    response.status(503).send('Sitemap temporarily unavailable');
  }
}
