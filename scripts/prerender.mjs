// Writes one HTML file per route so search engines and link previews get the
// right title and description, plus a sitemap. The app itself is unchanged.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { CATALOG } from '../src/data/catalog.ts';

const ORIGIN = 'https://srplay.vercel.app';
const base = await readFile('dist/index.html', 'utf8');
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const routes = [
  { path: '/browse', title: 'Browse | SR PLAY', description: `Browse ${CATALOG.length} legal services for films, anime, manga, live TV and sport. Filter by country and price.` },
  { path: '/about', title: 'About | SR PLAY', description: 'How SR PLAY chooses what to list, what the colours mean, and what happens to your data.' },
  { path: '/saved', title: 'Saved | SR PLAY', description: 'Your saved services, kept in your browser.', noindex: true },
  ...CATALOG.map((s) => ({ path: `/service/${s.id}`, title: `${s.name} | SR PLAY`, description: `${s.blurb} ${s.cost}.` })),
];

function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html no longer contains ${pattern}`);
  return html.replace(pattern, (_, a, b) => a + value + b);
}

for (const r of routes) {
  let html = base;
  for (const [pattern, value] of [
    [/(<title>)[^<]*(<\/title>)/, esc(r.title)],
    [/(name="description" content=")[^"]*(")/, esc(r.description)],
    [/(rel="canonical" href=")[^"]*(")/, ORIGIN + r.path],
    [/(property="og:title" content=")[^"]*(")/, esc(r.title)],
    [/(property="og:description" content=")[^"]*(")/, esc(r.description)],
    [/(property="og:url" content=")[^"]*(")/, ORIGIN + r.path],
  ]) html = swap(html, pattern, value);
  if (r.noindex) html = html.replace('</title>', '</title>\n    <meta name="robots" content="noindex" />');
  const file = `dist${r.path}.html`;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

const urls = ['/', ...routes.filter((r) => !r.noindex).map((r) => r.path)];
await writeFile('dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${ORIGIN}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Wrote ${routes.length} route pages and a sitemap of ${urls.length} urls.`);
