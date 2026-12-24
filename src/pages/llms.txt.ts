import type { APIRoute } from 'astro';
import { brands, plans, allFaqs, getPlansByBrand } from '../data';
import { publishedArticles, articleFaqs } from '../data/articles';
import { SITE } from '../data/navigation';

export const GET: APIRoute = () => {
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `- Domain: ${SITE.url}/`,
    `- Active providers indexed: ${brands.length}`,
    `- Reference pricing tiers: ${plans.length} (2026-12 snapshot)`,
    `- Published long-form articles: ${publishedArticles.length}`,
    `- Unique FAQs indexed: ${allFaqs.length + articleFaqs.length} (${allFaqs.length} site/provider + ${articleFaqs.length} article)`,
    '',
    '## Core Sections',
    `- [评测榜单](${SITE.url}/rankings/): 20家现役服务商统一排序台账`,
    `- [资费索引](${SITE.url}/pricing/): 78档参考套餐与月均折算`,
    `- [品牌名录](${SITE.url}/providers/): 20份独立服务商档案`,
    `- [文章总目录](${SITE.url}/articles/): 已发布原创指南与档案索引`,
    `- [问答中心](${SITE.url}/faq/): 212条计费、协议与品牌问答`,
    `- [选型工具](${SITE.url}/tools/): 横向比对与单GB成本精算器`,
    `- [评测口径](${SITE.url}/methodology/): 计费换算与排序边界说明`,
    `- [推广披露](${SITE.url}/disclosure/): 商业推广关系说明`,
    '',
    '## Published Articles',
    ...publishedArticles.map((a) => `- [${a.title}](${SITE.url}/articles/${a.slug}/): ${a.cluster} | ${a.articleType}`),
    '',
    '## Providers',
    ...brands.map((b) => `- [#${b.rank} ${b.name}](${SITE.url}/providers/${b.slug}/): ${b.lineType} | ${b.protocol} | ${getPlansByBrand(b.slug).length} tiers`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
