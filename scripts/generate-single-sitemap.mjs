#!/usr/bin/env node
/**
 * Deterministic Single-Sitemap Generator for 2027tiziceping.homes
 * Generates EXACTLY ONE sitemap file: dist/sitemap.xml (<urlset>, no sitemapindex, no child maps).
 * Reads actual built dist/ HTML files dynamically — zero hardcoded URL arrays.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://2027tiziceping.homes';
const EXCLUDED_ROUTES = new Set(['/404.html', '/404/', '/search/']);

function escXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name === 'pagefind' || e.name === '_astro') continue;
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(fp, out);
    else if (e.isFile() && e.name.toLowerCase().endsWith('.html')) out.push(fp);
  }
  return out;
}

function main() {
  if (!fs.existsSync(DIST)) {
    throw new Error('dist/ directory does not exist. Run astro build first.');
  }

  // Remove any legacy/stale sitemap files in dist/ root
  for (const f of fs.readdirSync(DIST)) {
    if (/^sitemap.*\.xml$/i.test(f) && f !== 'sitemap.xml') {
      fs.unlinkSync(path.join(DIST, f));
    }
  }

  const htmlFiles = walkHtml(DIST);
  const urlSet = new Set();

  for (const fp of htmlFiles) {
    const rel = path.relative(DIST, fp).replace(/\\/g, '/');
    const route = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -10)}` : `/${rel}`;
    if (EXCLUDED_ROUTES.has(route) || route === '/404.html') continue;

    const html = fs.readFileSync(fp, 'utf8');
    const robots = html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)?.[1] ?? '';
    if (/\bnoindex\b/i.test(robots)) continue;

    const canonical = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1]?.trim() ?? '';
    const expectedUrl = `${SITE_URL}${route}`;
    if (canonical && canonical !== expectedUrl) continue;
    if (!expectedUrl.startsWith(`${SITE_URL}/`)) continue;

    urlSet.add(expectedUrl);
  }

  const urls = [...urlSet].sort((a, b) => {
    if (a === `${SITE_URL}/`) return -1;
    if (b === `${SITE_URL}/`) return 1;
    return a.localeCompare(b, 'en');
  });

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${escXml(u)}</loc></url>`),
    '</urlset>',
    '',
  ];

  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), lines.join('\n'), 'utf8');
  console.log(`[generate-single-sitemap] Wrote dist/sitemap.xml (${urls.length} canonical URLs, deterministic single urlset)`);
}

main();
