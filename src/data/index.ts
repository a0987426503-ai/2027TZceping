import brandsRaw from './brands.json';
import plansRaw from './plans.json';
import rankingsLockRaw from './rankings.lock.json';
import siteFaqsRaw from './site-faqs.json';
import brandFaqs1To10Raw from './brand-faqs-1-10.json';
import brandFaqs11To20Raw from './brand-faqs-11-20.json';
import {
  BrandsArraySchema,
  PlansArraySchema,
  RankingsLockSchema,
  SiteFaqsSchema,
  BrandFaqsChunkSchema,
  type Brand,
  type Plan,
  type RankingsLock,
  type FaqItem,
} from './schema';

export const rankingsLock: RankingsLock = RankingsLockSchema.parse(rankingsLockRaw);

const parsedBrands: Brand[] = BrandsArraySchema.parse(brandsRaw);

// 校验品牌与榜单锁完全一致并严格按 1..20 排序
const rankMap = new Map<string, number>(
  rankingsLock.order.map((slug, idx) => [slug, idx + 1]),
);
for (const brand of parsedBrands) {
  const expectedRank = rankMap.get(brand.slug);
  if (expectedRank === undefined) {
    throw new Error(`品牌 ${brand.slug} 未出现在 rankings.lock.json 中`);
  }
  if (brand.rank !== expectedRank) {
    throw new Error(
      `品牌 ${brand.slug} rank (${brand.rank}) 与榜单锁 (${expectedRank}) 不一致`,
    );
  }
}

export const brands: Brand[] = [...parsedBrands].sort((a, b) => a.rank - b.rank);

export const plans: Plan[] = PlansArraySchema.parse(plansRaw);

// 校验所有套餐引用了合法品牌
const brandSlugs = new Set(brands.map((b) => b.slug));
for (const plan of plans) {
  if (!brandSlugs.has(plan.brandSlug)) {
    throw new Error(`套餐 ${plan.id} 引用了不存在的品牌 ${plan.brandSlug}`);
  }
}

export const siteFaqs: FaqItem[] = SiteFaqsSchema.parse(siteFaqsRaw);

const brandFaqs1To10: FaqItem[] = BrandFaqsChunkSchema.parse(brandFaqs1To10Raw);
const brandFaqs11To20: FaqItem[] = BrandFaqsChunkSchema.parse(brandFaqs11To20Raw);

export const brandFaqs: FaqItem[] = [...brandFaqs1To10, ...brandFaqs11To20];
export const allFaqs: FaqItem[] = [...siteFaqs, ...brandFaqs];

// 校验 212 条问答全部唯一且覆盖 20 个品牌各 10 条
const seenQuestions = new Set<string>();
const seenIds = new Set<string>();
for (const faq of allFaqs) {
  if (seenIds.has(faq.id)) {
    throw new Error(`问答 id 重复: ${faq.id}`);
  }
  seenIds.add(faq.id);
  const normQ = faq.question.trim();
  if (seenQuestions.has(normQ)) {
    throw new Error(`问答问题重复: ${faq.question}`);
  }
  seenQuestions.add(normQ);
}

for (const brand of brands) {
  const count = brandFaqs.filter((f) => f.brandSlug === brand.slug).length;
  if (count !== 10) {
    throw new Error(`品牌 ${brand.slug} 问答数量应为 10，实际为 ${count}`);
  }
}

export function getBrandBySlug(slug: string): Brand | undefined {
  return brands.find((b) => b.slug === slug);
}

export function getPlansByBrand(slug: string): Plan[] {
  return plans.filter((p) => p.brandSlug === slug);
}

export function getFaqsByBrand(slug: string): FaqItem[] {
  return brandFaqs.filter((f) => f.brandSlug === slug);
}

export * from './schema';
export * from './pricing';
