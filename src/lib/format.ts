export const safeExternalRel = 'nofollow sponsored noopener noreferrer';

export function formatDateCn(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return typeof input === 'string' ? input : '';
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}年${m}月${d}日`;
}

export function getBillingLabel(billing: string): string {
  switch (billing) {
    case 'monthly':
      return '月付';
    case 'quarterly':
      return '季付';
    case 'semiannual':
    case 'half_yearly':
      return '半年付';
    case 'annual':
    case 'yearly':
      return '年付';
    case 'custom_annual':
    case 'annual_total':
      return '年付（全年总量）';
    case 'biennial':
      return '两年付';
    case 'triennial':
      return '三年付';
    case 'onetime':
    case 'one_time':
    case 'lifetime':
      return '一次性不限时';
    default:
      return billing || '常规周期';
  }
}

export function getQuotaPeriodLabel(quotaPeriod: string): string {
  switch (quotaPeriod) {
    case 'monthly':
    case 'monthly_reset':
      return '每月重置';
    case 'quarterly':
      return '每季重置';
    case 'annual':
    case 'yearly':
    case 'annual_total':
      return '全年共用';
    case 'total':
    case 'onetime':
    case 'one_time':
    case 'lifetime':
      return '不限时总量';
    case 'unlimited':
      return '不限流量';
    default:
      return quotaPeriod || '按档期计';
  }
}

export function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
