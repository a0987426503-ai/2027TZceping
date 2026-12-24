import { z } from 'zod';

export const ArticleSectionSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
  bullets: z.array(z.string().min(1)).optional(),
  ordered: z.array(z.string().min(1)).optional(),
  table: z
    .object({
      caption: z.string().optional(),
      headers: z.array(z.string().min(1)).min(2),
      rows: z.array(z.array(z.string())).min(1),
    })
    .optional(),
  callout: z
    .object({
      title: z.string().min(1),
      text: z.string().min(1),
    })
    .optional(),
});

export const ArticleFaqSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const ArticleEntrySchema = z.object({
  id: z.string().regex(/^ART-\d{3}$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  seoTitle: z.string().min(1),
  description: z.string().min(1),
  primaryKeyword: z.string().min(1),
  searchIntent: z.string().min(1),
  cluster: z.string().min(1),
  articleType: z.string().min(1),
  batch: z.number().int().positive(),
  shard: z.number().int().positive(),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  readingMinutes: z.number().int().positive(),
  relatedBrands: z.array(z.string().min(1)).min(1),
  relatedLinks: z
    .array(
      z.object({
        label: z.string().min(1),
        href: z.string().min(1),
      })
    )
    .min(1),
  factSources: z
    .array(
      z.object({
        claim: z.string().min(1),
        source: z.string().min(1),
        url: z.string().nullable().optional(),
        verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
    )
    .min(1),
  lead: z.string().min(1),
  sections: z.array(ArticleSectionSchema).min(3),
  faqs: z.array(ArticleFaqSchema).length(10),
});

export type ArticleSection = z.infer<typeof ArticleSectionSchema>;
export type ArticleFaq = z.infer<typeof ArticleFaqSchema>;
export type ArticleEntry = z.infer<typeof ArticleEntrySchema>;

const modules = import.meta.glob(
  [
    './articles-pilot10/art-*.json',
    './articles-batch01/art-*.json',
    './articles-batch02/art-*.json',
    './articles-batch03/art-*.json',
    './articles-batch04/art-*.json',
  ],
  { eager: true }
) as Record<string, { default: unknown }>;

export const publishedArticles: ArticleEntry[] = Object.values(modules)
  .map((mod) => ArticleEntrySchema.parse(mod.default ?? mod))
  .sort((a, b) => a.id.localeCompare(b.id));

export const articleFaqs: Array<ArticleFaq & { articleId: string; articleSlug: string }> =
  publishedArticles.flatMap((art) =>
    art.faqs.map((faq) => ({
      ...faq,
      articleId: art.id,
      articleSlug: art.slug,
    }))
  );

export function getArticleBySlug(slug: string): ArticleEntry | undefined {
  return publishedArticles.find((a) => a.slug === slug);
}

export function countHanziInText(text: string): number {
  const m = String(text ?? '').match(/\p{Script=Han}/gu);
  return m ? m.length : 0;
}

export function getArticleCoreBodyHanzi(article: ArticleEntry): number {
  const parts: string[] = [article.lead];
  for (const s of article.sections) {
    parts.push(...s.paragraphs);
    if (s.bullets) parts.push(...s.bullets);
    if (s.ordered) parts.push(...s.ordered);
    if (s.table) {
      if (s.table.caption) parts.push(s.table.caption);
      parts.push(...s.table.headers);
      for (const row of s.table.rows) parts.push(...row);
    }
    if (s.callout) {
      parts.push(s.callout.title, s.callout.text);
    }
  }
  return countHanziInText(parts.join(' '));
}
