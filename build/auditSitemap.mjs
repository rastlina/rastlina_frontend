import { writeFile } from 'node:fs/promises';

const origin = 'https://www.rastlina.com';
const output = process.argv.find(arg => arg.startsWith('--output='))?.slice(9);
if (!output) throw new Error('Specify --output=<file>');
const sitemap = await fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(30_000) });
if (!sitemap.ok) throw new Error(`Sitemap HTTP ${sitemap.status}`);
const urls = Array.from((await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g), match => match[1].replace(/&amp;/g, '&'));
if (urls.some(url => new URL(url).origin !== origin)) throw new Error('Unexpected sitemap origin');
const records = [];
let index = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (index < urls.length) {
    const url = urls[index++];
    try {
      const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30_000) });
      const html = await response.text();
      const title = html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1] || '';
      const description = html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] || '';
      const canonical = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1] || '';
      const rows = Array.from(html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs), match => JSON.parse(match[1]));
      const schema = rows.flatMap(row => Array.isArray(row) ? row : row['@graph'] || [row]);
      const product = schema.find(item => item['@type'] === 'Product');
      records.push({ url, status: response.status, canonical, title, description, h1: /<h1(?:\s[^>]*)?>/i.test(html),
        noIndex: /noindex/i.test(response.headers.get('x-robots-tag') || '') || /name="robots"[^>]*content="[^"]*noindex/i.test(html),
        hasProduct: !!product, shipping: !!product?.offers?.shippingDetails, returnPolicy: !!product?.offers?.hasMerchantReturnPolicy,
        review: !!product?.review, aggregateRating: !!product?.aggregateRating,
      });
    } catch (error) {
      records.push({ url, error: String(error) });
    }
  }
}));
const products = records.filter(record => record.url.includes('/product/'));
const failures = records.filter(record => record.status !== 200 || record.noIndex || !record.h1 || !record.title || !record.description || record.canonical !== record.url || (record.url.includes('/product/') && !record.hasProduct));
const duplicate = field => Object.entries(records.reduce((counts, record) => { if (record[field]) counts[record[field]] = (counts[record[field]] || 0) + 1; return counts; }, {})).filter(([,count]) => count > 1);
const summary = { pages: urls.length, passed: records.length - failures.length, totalProducts: products.length, productSchema: products.filter(r => r.hasProduct).length,
  shipping: products.filter(r => r.shipping).length, returnPolicy: products.filter(r => r.returnPolicy).length,
  reviewedProducts: products.filter(r => r.review).length, ratedProducts: products.filter(r => r.aggregateRating).length,
  duplicateTitles: duplicate('title'), duplicateDescriptions: duplicate('description'), failures };
await writeFile(output, JSON.stringify({ summary, records }, null, 2));
console.log(JSON.stringify(summary, null, 2));
