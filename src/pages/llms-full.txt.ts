import type { APIRoute } from 'astro';
import { brands, plans, computePlanPricing, formatCny } from '../data';
import { publishedArticles } from '../data/articles';
import { SITE } from '../data/navigation';

export const GET: APIRoute = () => {
  const lines = [
    `# ${SITE.name} — Full Data Index`,
    '',
    `Canonical URL: ${SITE.url}/`,
    `Data snapshot: 2026-12 reference plans (verify final checkout price with each provider).`,
    `Ranking notice: Editorial persisted order. Huanqiuti (#1) shows 80% reference price alongside original price; the other 19 providers show original reference prices.`,
    '',
    '## Published Articles',
    '',
    ...publishedArticles.map((a) => `- [${a.title}](${SITE.url}/articles/${a.slug}/) (${a.publishedAt}) — ${a.description}`),
    '',
    '## Providers & Plans',
    '',
  ];

  for (const b of brands) {
    lines.push(`### #${b.rank} ${b.name} (${SITE.url}/providers/${b.slug}/)`);
    lines.push(`- Line: ${b.lineType}`);
    lines.push(`- Protocol: ${b.protocol}`);
    if (b.officialUrl) lines.push(`- Official URL: ${b.officialUrl}`);
    lines.push(`- Coupon: ${b.couponCode ?? 'None publicly listed'}`);
    lines.push(`- Summary: ${b.summary}`);
    const bPlans = plans.filter((p) => p.brandSlug === b.slug);
    for (const pl of bPlans) {
      const cp = computePlanPricing(pl);
      const priceNote = cp.hasExclusive80Discount
        ? `${cp.displayPrimaryPrice} (原价 ¥${formatCny(cp.originalPriceCny)})`
        : `${cp.displayPrimaryPrice}${cp.displaySecondaryNote ? ` | ${cp.displaySecondaryNote}` : ''}`;
      lines.push(`  - ${pl.name}: ${priceNote} | ${cp.displayQuotaText} | ¥${formatCny(cp.perGbPriceCny)}/GB`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
