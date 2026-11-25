import { createServer } from 'vite';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { criticalCss } from './criticalCss.mjs';
import { homeBootstrap } from './homeBootstrap.mjs';
import { catalogueBootstrap } from '../src/lib/catalogueBootstrap.mjs';

// Render only the public first screen. No product prices, stock, personal
// information or authenticated API responses are captured in static HTML.
process.env.RASTLINA_PRERENDER = '1';
const server = await createServer({
  mode: 'production',
  server: { middlewareMode: true, watch: null },
  appType: 'custom',
  ssr: { noExternal: ['react-helmet-async'] },
});
try {
  const { render, renderMetadata, metadataPaths, renderPublicContent, articles } = await server.ssrLoadModule('/src/entry-server.tsx');
  const { html, helmet } = render();
  if (!html.includes('data-plant-journey') || !html.includes('id="nursery-story"') || !html.includes('Buy Indoor Plants Online in India')) {
    throw new Error('Public homepage prerender is incomplete; refusing to publish it.');
  }
  let template = await readFile('dist/index.html', 'utf8');
  template = template.replace('</head>', `<script>${catalogueBootstrap()}</script></head>`);
  if (!template.includes('<div id="root"></div>')) {
    throw new Error('Expected a fresh client template; rebuild before prerendering.');
  }
  // Root index files take precedence over rewrites on static hosts. Preserve
  // the empty SPA shell separately for shop, product and account routes.
  await writeFile('dist/app.html', template);
  await writeFile('dist/server-shell.html', template);
  const builtAssets = await readdir('dist/assets');
  const articleData = articles.map(article => {
    if (article.image.startsWith('/optimized/')) return { ...article, image: `https://www.rastlina.com${article.image}` };
    const base = article.image.split('/').pop().split('.')[0];
    const image = builtAssets.find(file => file.startsWith(`${base}-`) && /\.(webp|avif|jpe?g|png)$/.test(file));
    if (!image) throw new Error(`Missing article image: ${base}`);
    return { ...article, image: `https://www.rastlina.com/assets/${image}` };
  });
  await writeFile('dist/article-data.json', JSON.stringify(articleData));
  for (const path of metadataPaths) {
    const metadata = renderMetadata(path);
    let shell = template.replace(/<title[^>]*>[^<]*<\/title>/, metadata.title.toString())
      .replace(/<meta name="robots"[^>]*>/, '')
      .replace('</head>', `${metadata.meta.toString()}${metadata.link.toString()}${metadata.script.toString()}</head>`);
    const content = renderPublicContent(path);
    // Shop is rendered dynamically with its live catalogue. Every other public
    // metadata route must include its actual page body before JavaScript runs.
    if (path !== '/shop' && !content.includes('<h1')) throw new Error(`Missing public page content: ${path}`);
    if (content) shell = shell.replace('<div id="root"></div>', `<div id="root">${content}</div>`);
    // Normal createRoot startup retains the existing interactive page behavior.
    await writeFile(`dist/seo-${path.slice(1)}.html`, shell);
  }
  const styles = template.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
  if (!styles || !styles[1].startsWith('/assets/')) throw new Error('Missing homepage stylesheet');
  const css = await readFile(`dist${styles[1]}`, 'utf8');
  const initialCss = criticalCss(css, html);
  template = template.replace(styles[0], `<style>${initialCss.replace(/<\/style/gi, '<\\/style')}</style>`);
  console.log(`Initial styles: ${css.length} -> ${initialCss.length} characters`);
  // Discover the responsive image before the inline stylesheet and let it
  // take priority over the non-render-blocking app bootstrap download.
  const preload = template.match(/<link rel="preload"[^>]*as="image"[^>]*>/);
  if (preload) {
    template = template.replace(preload[0], '');
    template = template.replace(/(<meta name="viewport"[^>]*>)/, `$1${preload[0]}`);
  }
  const entry = template.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/);
  if (!entry) throw new Error('Missing homepage app entry');
  template = template.replace(entry[0], `<script type="module">${homeBootstrap(entry[1], '', styles[1])}</script>`);
  template = template.replace('<div id="root"></div>', `<div id="root" data-prerendered="true">${html}</div>`);
  template = template.replace(/<title>[^<]*<\/title>/, helmet.title.toString());
  template = template.replace(/<meta name="robots"[^>]*>/, '');
  template = template.replace('</head>', `${helmet.meta.toString()}${helmet.link.toString()}${helmet.script.toString()}</head>`);
  const firstImage = template.match(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/);
  if (firstImage) {
    template = template.replace(firstImage[0], '');
    template = template.replace(/(<meta name="viewport"[^>]*>)/, `$1${firstImage[0]}`);
  }
  await writeFile('dist/index.html', template);
  console.log(`Prerendered public homepage: ${template.length} characters`);
} finally {
  await server.close();
}
