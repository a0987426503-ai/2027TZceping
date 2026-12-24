import type { Plan } from './schema';

export interface ComputedPlanPricing {
  originalPriceCents: number;
  effectivePriceCents: number;
  originalMonthlyAvgCents: number | null;
  effectiveMonthlyAvgCents: number | null;
  originalPriceCny: number;
  effectivePriceCny: number;
  hasExclusive80Discount: boolean;
  discountLabel: string | null;
  isAnnualLike: boolean;
  originalMonthlyAvgCny: number | null;
  effectiveMonthlyAvgCny: number | null;
  perGbPriceCny: number;
  displayPrimaryPrice: string;
  displaySecondaryNote: string;
  displayQuotaText: string;
}

export interface LowestPlanSummary {
  primary: string;
  secondary: string;
  lowestPlan: Plan;
}

export function toCents(cny: number): number {
  return Math.round(cny * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function formatCents(cents: number): string {
  const rounded = Math.round(cents);
  const sign = rounded < 0 ? '-' : '';
  const abs = Math.abs(rounded);
  const yuan = Math.floor(abs / 100);
  const fen = abs % 100;
  if (fen === 0) return `${sign}${yuan}`;
  return `${sign}${yuan}.${String(fen).padStart(2, '0')}`;
}

// 仅对 huanqiuti 应用专属 8折参考价（× 0.8，基于整数分精确计算）
export function applyHuanqiuti80Cents(origCents: number): number {
  return Math.round((origCents * 8) / 10);
}

export function isHuanqiutiBrand(slug: string): boolean {
  return slug === 'huanqiuti';
}

export function formatCny(value: number): string {
  return formatCents(toCents(value));
}

export function computePlanPricing(plan: Plan): ComputedPlanPricing {
  const hasExclusive80Discount = isHuanqiutiBrand(plan.brandSlug);
  const originalPriceCents = toCents(plan.originalPriceCny);
  const effectivePriceCents = hasExclusive80Discount
    ? applyHuanqiuti80Cents(originalPriceCents)
    : originalPriceCents;
  const discountLabel = hasExclusive80Discount ? '8折参考价' : null;
  const isAnnualLike =
    plan.billingCycle === 'annual' || plan.billingCycle === 'custom_annual';

  const originalMonthlyAvgCents = isAnnualLike
    ? Math.round(originalPriceCents / 12)
    : null;
  const effectiveMonthlyAvgCents = isAnnualLike
    ? Math.round(effectivePriceCents / 12)
    : null;

  const originalPriceCny = fromCents(originalPriceCents);
  const effectivePriceCny = fromCents(effectivePriceCents);
  const originalMonthlyAvgCny =
    originalMonthlyAvgCents !== null ? fromCents(originalMonthlyAvgCents) : null;
  const effectiveMonthlyAvgCny =
    effectiveMonthlyAvgCents !== null ? fromCents(effectiveMonthlyAvgCents) : null;

  let perGbPriceCents: number;
  let displayQuotaText: string;

  if (plan.quotaPeriod === 'annual_total') {
    perGbPriceCents = Math.round(effectivePriceCents / plan.trafficGb);
    displayQuotaText = `全年共用 ${plan.trafficGb}GB（不按月重置）`;
  } else if (isAnnualLike) {
    perGbPriceCents = Math.round(effectivePriceCents / (plan.trafficGb * 12));
    displayQuotaText = `${plan.trafficGb}GB/月`;
  } else if (plan.quotaPeriod === 'onetime') {
    perGbPriceCents = Math.round(effectivePriceCents / plan.trafficGb);
    displayQuotaText = `${plan.trafficGb}GB 总量（不限时）`;
  } else {
    perGbPriceCents = Math.round(effectivePriceCents / plan.trafficGb);
    displayQuotaText = `${plan.trafficGb}GB/月`;
  }

  const perGbPriceCny = fromCents(perGbPriceCents);

  let displayPrimaryPrice: string;
  let displaySecondaryNote: string;

  if (isAnnualLike && effectiveMonthlyAvgCents !== null) {
    displayPrimaryPrice = `约 ¥${formatCents(effectiveMonthlyAvgCents)}/月`;
    if (hasExclusive80Discount) {
      displaySecondaryNote = `年付折后 ¥${formatCents(effectivePriceCents)}（原 ¥${formatCents(originalPriceCents)} · 一次付清）`;
    } else {
      displaySecondaryNote = `年付整单 ¥${formatCents(originalPriceCents)} · 一次付清`;
    }
  } else if (plan.billingCycle === 'onetime') {
    displayPrimaryPrice = `¥${formatCents(effectivePriceCents)}`;
    if (hasExclusive80Discount) {
      displaySecondaryNote = `八折估算（原 ¥${formatCents(originalPriceCents)} · 买断）`;
    } else {
      displaySecondaryNote = '单次买断';
    }
  } else {
    displayPrimaryPrice = `¥${formatCents(effectivePriceCents)}/月`;
    if (hasExclusive80Discount) {
      displaySecondaryNote = `八折估算（原 ¥${formatCents(originalPriceCents)}）`;
    } else {
      displaySecondaryNote = '';
    }
  }

  return {
    originalPriceCents,
    effectivePriceCents,
    originalMonthlyAvgCents,
    effectiveMonthlyAvgCents,
    originalPriceCny,
    effectivePriceCny,
    hasExclusive80Discount,
    discountLabel,
    isAnnualLike,
    originalMonthlyAvgCny,
    effectiveMonthlyAvgCny,
    perGbPriceCny,
    displayPrimaryPrice,
    displaySecondaryNote,
    displayQuotaText,
  };
}

const CYCLE_TIE_ORDER: Record<Plan['billingCycle'], number> = {
  monthly: 0,
  annual: 1,
  custom_annual: 2,
  onetime: 3,
};

export function getLowestPlanSummary(
  brandSlug: string,
  allPlans: Plan[],
): LowestPlanSummary {
  const brandPlans = allPlans.filter((p) => p.brandSlug === brandSlug);
  if (brandPlans.length === 0) {
    throw new Error(`未找到品牌 ${brandSlug} 的套餐数据`);
  }

  const ranked = brandPlans
    .map((plan) => {
      const pricing = computePlanPricing(plan);
      const comparableCents =
        pricing.effectiveMonthlyAvgCents !== null
          ? pricing.effectiveMonthlyAvgCents
          : pricing.effectivePriceCents;
      return { plan, pricing, comparableCents };
    })
    .sort((a, b) => {
      if (a.comparableCents !== b.comparableCents) return a.comparableCents - b.comparableCents;
      const cycleDiff =
        CYCLE_TIE_ORDER[a.plan.billingCycle] -
        CYCLE_TIE_ORDER[b.plan.billingCycle];
      if (cycleDiff !== 0) return cycleDiff;
      return b.plan.trafficGb - a.plan.trafficGb;
    });

  const best = ranked[0];
  return {
    primary: best.pricing.displayPrimaryPrice,
    secondary: best.pricing.displaySecondaryNote,
    lowestPlan: best.plan,
  };
}

export interface PriceDiffResult {
  relation: '高于' | '低于' | '相同';
  diffCents: number;
  diffFormatted: string;
  summary: string;
}

export function comparePriceCentsDiff(
  leftCents: number,
  rightCents: number,
): PriceDiffResult {
  const left = Math.round(leftCents);
  const right = Math.round(rightCents);
  const rawDiff = left - right;
  const diffCents = Math.abs(rawDiff);
  const diffFormatted = formatCents(diffCents);

  if (rawDiff > 0) {
    return {
      relation: '高于',
      diffCents,
      diffFormatted,
      summary: `高于（相差 ¥${diffFormatted}）`,
    };
  }
  if (rawDiff < 0) {
    return {
      relation: '低于',
      diffCents,
      diffFormatted,
      summary: `低于（相差 ¥${diffFormatted}）`,
    };
  }
  return {
    relation: '相同',
    diffCents: 0,
    diffFormatted: '0',
    summary: '相同（相差 ¥0）',
  };
}

export function describePriceDiff(
  leftCents: number,
  rightCents: number,
): PriceDiffResult {
  return comparePriceCentsDiff(leftCents, rightCents);
}

export type CalculatorCycleFilter = 'all' | 'monthly' | 'annual' | 'onetime';
export type CalculatorSortMode = 'compare_price' | 'per_gb';
export type DemandMode = 'monthly' | 'onetime';

export interface CalculatorInput {
  needGb: number;
  cycle?: CalculatorCycleFilter;
  maxBudgetCents?: number | null;
  demandMode?: DemandMode;
}

export interface MatchedPlanEvaluation {
  plan: Plan;
  pricing: ComputedPlanPricing;
  matched: boolean;
  excludeReason: 'cycle_mismatch' | 'insufficient_traffic' | 'over_budget' | null;
  filterCycle: 'monthly' | 'annual' | 'onetime';
  demandMode: DemandMode;
  requiredGb: number;
  availableGb: number;
  comparePriceCents: number;
  perGbPriceCents: number;
  matchBasisText: string;
}

function normalizeGbValue(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export function evaluatePlanMatch(
  plan: Plan,
  pricing: ComputedPlanPricing,
  input: CalculatorInput,
): MatchedPlanEvaluation {
  const cycle: CalculatorCycleFilter = input.cycle ?? 'all';
  const demandMode: DemandMode = input.demandMode ?? 'monthly';
  const maxBudgetCents = input.maxBudgetCents ?? null;
  const needGb = normalizeGbValue(input.needGb);

  const filterCycle: 'monthly' | 'annual' | 'onetime' =
    plan.billingCycle === 'monthly'
      ? 'monthly'
      : plan.billingCycle === 'onetime'
      ? 'onetime'
      : 'annual';

  const comparePriceCents = pricing.isAnnualLike
    ? pricing.effectiveMonthlyAvgCents !== null
      ? pricing.effectiveMonthlyAvgCents
      : pricing.effectivePriceCents
    : pricing.effectivePriceCents;

  const perGbPriceCents = toCents(pricing.perGbPriceCny);
  const availableGb = plan.trafficGb;

  let requiredGb: number;
  let matchBasisText: string;

  if (plan.quotaPeriod === 'annual_total') {
    if (demandMode === 'onetime') {
      requiredGb = needGb;
      matchBasisText = `按单次总量需求 ${needGb}GB 核对全年共用池 ${plan.trafficGb}GB`;
    } else {
      const annualNeedGb = normalizeGbValue(needGb * 12);
      requiredGb = annualNeedGb;
      matchBasisText =
        plan.trafficGb >= annualNeedGb
          ? `全年预计需求 ${annualNeedGb}GB（${needGb}GB×12）≤ 全年共用 ${plan.trafficGb}GB`
          : `全年预计需求 ${annualNeedGb}GB（${needGb}GB×12）> 全年共用 ${plan.trafficGb}GB（配额不足）`;
    }
  } else if (plan.quotaPeriod === 'onetime') {
    requiredGb = needGb;
    matchBasisText = `一次性包按单次需求 ${needGb}GB 核对整包总量 ${plan.trafficGb}GB（不按月×12折算）`;
  } else {
    requiredGb = needGb;
    matchBasisText =
      plan.trafficGb >= needGb
        ? `每月可用 ${plan.trafficGb}GB ≥ 月需求 ${needGb}GB`
        : `每月可用 ${plan.trafficGb}GB < 月需求 ${needGb}GB（配额不足）`;
  }

  let matched = true;
  let excludeReason: MatchedPlanEvaluation['excludeReason'] = null;

  if (cycle !== 'all' && filterCycle !== cycle) {
    matched = false;
    excludeReason = 'cycle_mismatch';
  } else if (availableGb < requiredGb) {
    matched = false;
    excludeReason = 'insufficient_traffic';
  } else if (maxBudgetCents !== null && comparePriceCents > maxBudgetCents) {
    matched = false;
    excludeReason = 'over_budget';
  }

  return {
    plan,
    pricing,
    matched,
    excludeReason,
    filterCycle,
    demandMode,
    requiredGb,
    availableGb,
    comparePriceCents,
    perGbPriceCents,
    matchBasisText,
  };
}

export function sortMatchedPlans(
  items: MatchedPlanEvaluation[],
  sortMode: CalculatorSortMode = 'compare_price',
): MatchedPlanEvaluation[] {
  return [...items].sort((a, b) => {
    if (sortMode === 'per_gb') {
      if (a.perGbPriceCents !== b.perGbPriceCents) {
        return a.perGbPriceCents - b.perGbPriceCents;
      }
      if (a.comparePriceCents !== b.comparePriceCents) {
        return a.comparePriceCents - b.comparePriceCents;
      }
      if (a.pricing.effectivePriceCents !== b.pricing.effectivePriceCents) {
        return a.pricing.effectivePriceCents - b.pricing.effectivePriceCents;
      }
      return a.plan.id.localeCompare(b.plan.id);
    }

    if (a.comparePriceCents !== b.comparePriceCents) {
      return a.comparePriceCents - b.comparePriceCents;
    }
    if (a.perGbPriceCents !== b.perGbPriceCents) {
      return a.perGbPriceCents - b.perGbPriceCents;
    }
    if (a.pricing.effectivePriceCents !== b.pricing.effectivePriceCents) {
      return a.pricing.effectivePriceCents - b.pricing.effectivePriceCents;
    }
    return a.plan.id.localeCompare(b.plan.id);
  });
}
