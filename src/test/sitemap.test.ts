import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import handler from '../../api/sitemap';

afterEach(() => vi.unstubAllGlobals());
// jsdom's AbortSignal lacks Node's timeout method used by the server handler.
beforeEach(() => vi.stubGlobal('AbortSignal', { timeout: vi.fn(() => undefined) }));

function responseFixture() {
  const result = { code: 0, body: '', headers: {} as Record<string, string> };
  const response = {
    setHeader(name: string, value: string) { result.headers[name] = value; },
    status(code: number) { result.code = code; return response; },
    send(body: string) { result.body = body; },
  };
  return { result, response };
}

it('includes public policies, unique encoded products, and excludes private pages', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [
    { slug: 'snake-plant' }, { slug: 'snake-plant' }, { slug: '' }, { slug: 'plant & pot' },
  ] }));
  const { result, response } = responseFixture();
  await handler(null, response);
  expect(result.code).toBe(200);
  expect(result.headers['Content-Type']).toContain('application/xml');
  expect(result.body.match(/\/product\/snake-plant/g)).toHaveLength(1);
  expect(result.body).toContain('/product/plant%20%26%20pot');
  for (const path of ['privacy-policy', 'terms-and-conditions', 'replacement-policy']) expect(result.body).toContain(`/${path}</loc>`);
  for (const path of ['login', 'profile', 'checkout']) expect(result.body).not.toContain(`/${path}</loc>`);
});

it('returns temporary failure instead of a misleading empty product sitemap', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
  const { result, response } = responseFixture();
  await handler(null, response);
  expect(result.code).toBe(503);
});

it('keeps all products when the catalogue is paginated', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [{ slug: 'first' }], next: '?page=2' }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [{ slug: 'second' }], next: null }) }));
  const { result, response } = responseFixture();
  await handler(null, response);
  expect(result.code).toBe(200);
  expect(result.body).toContain('/product/first');
  expect(result.body).toContain('/product/second');
});

it('rejects pagination outside the public catalogue API', async () => {
  const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ results: [], next: 'https://example.com/private' }) });
  vi.stubGlobal('fetch', fetch);
  const { result, response } = responseFixture();
  await handler(null, response);
  expect(result.code).toBe(503);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('includes each populated canonical category once, without utility facets', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [
    { slug: 'first', category_slug: 'exotic-beauties' }, { slug: 'second', category_slug: 'exotic-beauties' },
    { slug: 'third', category_slug: 'calathea' }, { slug: 'fourth', category_slug: '<bad>' },
  ] }));
  const { result, response } = responseFixture();
  await handler(null, response);
  expect(result.code).toBe(200);
  expect(result.body.match(/\/shop\?category=exotic-beauties/g)).toHaveLength(1);
  expect(result.body).toContain('/shop?category=calathea</loc>');
  expect(result.body).not.toContain('category=%3Cbad%3E');
  expect(result.body).not.toContain('ordering=');
});

it('adds populated room collections and the plant combo landing page without duplicating the home catalogue', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [
    { slug: 'first', main_category_slug: 'combos-bundles', space_tags: [{ slug: 'home' }, { slug: 'bedroom' }, { slug: 'office' }] },
  ] }));
  const { result, response } = responseFixture();
  await handler(null, response);
  expect(result.body).toContain('/shop?space=bedroom</loc>');
  expect(result.body).toContain('/shop?space=office</loc>');
  expect(result.body).toContain('/shop?main_category=combos-bundles</loc>');
  expect(result.body).not.toContain('/shop?space=home</loc>');
  expect(result.body).not.toContain('/shop?space=living-room</loc>');
});

it('includes product photo URLs in the image sitemap namespace and the new care guides', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [
    { slug: 'first', images: [{ image: 'https://api.rastlina.com/media/01-lifestyle-hero.webp' }, { image: 'https://api.rastlina.com/media/02-top-view.webp' }, {image:'https://api.rastlina.com/media/03-care-benefits.webp'}] },
  ] }));
  const { result, response } = responseFixture();
  await handler(null, response);
  expect(result.body).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
  expect(result.body).toContain('<image:loc>https://api.rastlina.com/media/01-lifestyle-hero.webp</image:loc>');
  expect(result.body).toContain('<image:loc>https://api.rastlina.com/media/02-top-view.webp</image:loc>');
  expect(result.body).not.toContain('03-care-benefits.webp');
  expect(result.body).toContain('/blog/4</loc>');
  expect(result.body).toContain('/blog/5</loc>');
});
