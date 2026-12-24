import type { APIRoute } from 'astro';
import { brands } from '../data';
import { publishedArticles } from '../data/articles';
import { SITE } from '../data/navigation';

export const GET: APIRoute = () => {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const items = [
    ...publishedArticles.map((art) => ({
      title: art.title,
      url: `${SITE.url}/articles/${art.slug}/`,
      desc: art.description,
    })),
    { title: '2027 现役服务商评测榜单', url: `${SITE.url}/rankings/`, desc: '20 家现役机场统一台账排位与参数对比。' },
    { title: '78 档参考套餐资费索引', url: `${SITE.url}/pricing/`, desc: '按月付、年付及不限时流量包汇总参考价与月均换算。' },
    { title: '全站问答中心（212 条）', url: `${SITE.url}/faq/`, desc: '12 条通用选型问答与 20 家服务商 200 条专属问答。' },
    ...brands.map((b) => ({
      title: `${b.name} 品牌档案与资费解析`,
      url: `${SITE.url}/providers/${b.slug}/`,
      desc: b.summary,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(SITE.name)}</title>
    <link>${SITE.url}/</link>
    <description>${esc(SITE.description)}</description>
    <language>zh-CN</language>
    <lastBuildDate>Wed, 23 Dec 2026 12:30:00 GMT</lastBuildDate>
${items
  .map(
    (it) => `    <item>
      <title>${esc(it.title)}</title>
      <link>${esc(it.url)}</link>
      <guid>${esc(it.url)}</guid>
      <description>${esc(it.desc)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
