import { z } from 'zod';

export const DiscountPolicySchema = z.enum([
  'exclusive_80pct_reference',
  'original_price_only',
]);

export const BillingCycleSchema = z.enum([
  'monthly',
  'annual',
  'custom_annual',
  'onetime',
]);

export const QuotaPeriodSchema = z.enum([
  'monthly',
  'monthly_reset',
  'annual_total',
  'onetime',
]);

export const BrandSchema = z
  .object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+$/, 'slug 仅允许小写字母与数字'),
    name: z.string().min(1),
    rank: z.number().int().min(1).max(20),
    officialUrl: z.string().url().nullable(),
    affiliateUrl: z.string().url().startsWith('https://'),
    inviteCode: z.string().min(1),
    couponCode: z.string().min(1).nullable(),
    lineType: z.string().min(2),
    protocol: z.string().min(2),
    discountPolicy: DiscountPolicySchema,
    summary: z.string().min(20),
    highlights: z.array(z.string().min(6)).min(2),
    limitations: z.array(z.string().min(6)).min(1),
    suitableFor: z.array(z.string().min(4)).min(2),
    billingNotes: z.string().min(12),
    planProfileNote: z.string().min(12),
  })
  .superRefine((brand, ctx) => {
    if (brand.slug === 'huanqiuti' && brand.discountPolicy !== 'exclusive_80pct_reference') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '环球梯必须使用 exclusive_80pct_reference 口径',
      });
    }
    if (brand.slug !== 'huanqiuti' && brand.discountPolicy !== 'original_price_only') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `非环球梯品牌 ${brand.slug} 必须使用 original_price_only 口径`,
      });
    }
  });

export const PlanSchema = z
  .object({
    id: z.string().min(3),
    brandSlug: z.string().regex(/^[a-z0-9]+$/),
    name: z.string().min(1),
    billingCycle: BillingCycleSchema,
    originalPriceCny: z.number().positive(),
    trafficGb: z.number().positive(),
    quotaPeriod: QuotaPeriodSchema,
    note: z.string().optional(),
  })
  .superRefine((plan, ctx) => {
    if (plan.brandSlug === 'huanqiuti' && plan.originalPriceCny === 15) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '环球梯已停售的 15 元档位禁止入库',
      });
    }
    if (plan.billingCycle === 'custom_annual' && plan.quotaPeriod !== 'annual_total') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `自定义年付套餐 ${plan.id} 必须标注 annual_total 流量周期`,
      });
    }
    if (plan.billingCycle === 'onetime' && plan.quotaPeriod !== 'onetime') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `一次性流量包 ${plan.id} 必须标注 onetime 流量周期`,
      });
    }
  });

export const RankingEntrySchema = z.object({
  rank: z.number().int().min(1).max(20),
  slug: z.string().regex(/^[a-z0-9]+$/),
  name: z.string().min(1),
  lockType: z.enum(['fixed', 'seeded_random']),
});

export const RankingsLockSchema = z
  .object({
    site: z.literal('2027tiziceping.homes'),
    seed: z.string().min(1),
    lockedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    fixedSlots: z.object({
      top: z.array(z.number().int()),
      middle: z.array(z.number().int()),
    }),
    order: z.array(z.string()).length(20),
    entries: z.array(RankingEntrySchema).length(20),
  })
  .superRefine((lock, ctx) => {
    const uniqueOrder = new Set(lock.order);
    if (uniqueOrder.size !== 20) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: '榜单 order 存在重复 slug' });
    }
    const fixedChecks: Array<[number, string]> = [
      [0, 'huanqiuti'],
      [1, 'dalaoyun'],
      [2, 'yunjixiexian'],
      [6, 'shanyue'],
      [7, 'jilianyun'],
      [8, 'guangsuyun'],
    ];
    for (const [idx, expected] of fixedChecks) {
      if (lock.order[idx] !== expected) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `固定位次 #${idx + 1} 应为 ${expected}，实际为 ${lock.order[idx]}`,
        });
      }
    }
  });

export const countHanzi = (text: string): number =>
  (text.match(/\p{Script=Han}/gu) ?? []).length;

export const FaqItemSchema = z
  .object({
    id: z.string().min(3),
    scope: z.enum(['site', 'brand']),
    brandSlug: z.string().regex(/^[a-z0-9]+$/).nullable(),
    category: z.string().min(2),
    question: z.string().min(6),
    answer: z.string().min(40),
  })
  .superRefine((faq, ctx) => {
    if (faq.scope === 'site' && faq.brandSlug !== null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `全站问答 ${faq.id} 的 brandSlug 必须为 null` });
    }
    if (faq.scope === 'brand' && !faq.brandSlug) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `品牌问答 ${faq.id} 必须指定 brandSlug` });
    }
    if (countHanzi(faq.answer) < 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `问答 ${faq.id} 汉字数不足 50（当前 ${countHanzi(faq.answer)}）`,
      });
    }
  });

export const BrandsArraySchema = z.array(BrandSchema).length(20);
export const PlansArraySchema = z.array(PlanSchema).length(78);
export const SiteFaqsSchema = z.array(FaqItemSchema).length(12);
export const BrandFaqsChunkSchema = z.array(FaqItemSchema).length(100);

export type DiscountPolicy = z.infer<typeof DiscountPolicySchema>;
export type BillingCycle = z.infer<typeof BillingCycleSchema>;
export type QuotaPeriod = z.infer<typeof QuotaPeriodSchema>;
export type Brand = z.infer<typeof BrandSchema>;
export type Plan = z.infer<typeof PlanSchema>;
export type RankingsLock = z.infer<typeof RankingsLockSchema>;
export type FaqItem = z.infer<typeof FaqItemSchema>;
