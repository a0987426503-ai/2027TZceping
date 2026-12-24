/**
 * SEO, GEO, AEO & JSON-LD structured data helpers for 2027梯子测评.
 * Strictly emits verifiable facts only — zero fabricated AggregateRating / reviewCount.
 */

export const SITE_URL = 'https://2027tiziceping.homes';
export const SITE_NAME = '2027梯子测评';
export const SITE_TAGLINE = '独立机场与代理网络服务评测台账';
export const SITE_DESCRIPTION =
  '2027梯子测评（2027tiziceping.homes）聚焦 20 家核心服务商与 78 档核验参考套餐，提供透明口径排名、年付月均资费横评、协议与线路档案及常见问题解答。';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.svg`;
export const TELEGRAM_HANDLE = '@swbl1100';
export const TELEGRAM_URL = 'https://t.me/swbl1100';

export interface BreadcrumbItem {
  name: string;
  path?: string;
  href?: string;
}

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

export interface ItemListEntry {
  name: string;
  url: string;
  position?: number;
  description?: string;
}

export interface BrandLike {
  brand?: string;
  name?: string;
  slug: string;
  rank?: number;
  lineType?: string;
  protocol?: string;
  officialUrl?: string | null;
  affiliateUrl?: string;
  summary?: string;
  description?: string;
  discountPolicy?: string;
}

export interface PlanLike {
  name: string;
  billing?: string;
  billingCycle?: string;
  originalPriceCny?: number;
  priceCny?: number;
  reference80PriceCny?: number;
  trafficGb?: number;
  trafficLabel?: string;
  quotaRule?: string;
  quotaType?: string;
}

export interface ArticleSchemaInput {
  title: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
}

/**
 * Normalizes a route path or full URL into a canonical https://2027tiziceping.homes/... URL.
 * File paths (e.g. .xml, .txt, .svg, .html) keep no trailing slash; page routes enforce trailing slash.
 */
export function canonicalUrl(inputPath: string = '/'): string {
  const raw = String(inputPath || '/').trim();
  if (/^https?:\/\//i.test(raw)) {
    const parsed = new URL(raw);
    const pathname = normalizePathname(parsed.pathname);
    return `${SITE_URL}${pathname}`;
  }
  const clean = raw.split('#')[0]?.split('?')[0] ?? '/';
  return `${SITE_URL}${normalizePathname(clean)}`;
}

function normalizePathname(p: string): string {
  let pathname = p.startsWith('/') ? p : `/${p}`;
  pathname = pathname.replace(/\/{2,}/g, '/');
  if (pathname === '/') return '/';
  const isFile = /\.[a-z0-9]{1,8}$/i.test(pathname);
  if (isFile) return pathname;
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

/**
 * Counts pure Han script characters using Unicode property escape.
 */
export function countHanzi(text: string): number {
  if (!text) return 0;
  const matches = String(text).match(/\p{Script=Han}/gu);
  return matches ? matches.length : 0;
}

/**
 * Strips HTML tags and normalizes whitespace for clean schema plain-text fields.
 */
export function toPlainText(input: string): string {
  return String(input ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: ['2027梯子测评台账', '2027tiziceping.homes'],
    url: `${SITE_URL}/`,
    description: SITE_DESCRIPTION,
    inLanguage: 'zh-CN',
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo.svg`,
    },
    description: SITE_DESCRIPTION,
    sameAs: [TELEGRAM_URL],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'editorial support',
        url: `${SITE_URL}/contact/`,
        availableLanguage: ['zh-CN'],
      },
    ],
  };
}

export function buildBreadcrumbSchema(crumbs: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: toPlainText(crumb.name),
      item: canonicalUrl(crumb.path ?? crumb.href ?? '/'),
    })),
  };
}

/**
 * Generates FAQPage JSON-LD maintaining strict 1:1 parity with visible DOM FAQ items.
 */
export function buildFaqSchema(items: FaqSchemaItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: toPlainText(item.question),
      acceptedAnswer: {
        '@type': 'Answer',
        text: toPlainText(item.answer),
      },
    })),
  };
}

export function buildItemListSchema(name: string, items: ItemListEntry[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: toPlainText(name),
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => {
      const entry: Record<string, unknown> = {
        '@type': 'ListItem',
        position: item.position ?? idx + 1,
        name: toPlainText(item.name),
        url: canonicalUrl(item.url),
      };
      if (item.description) {
        entry.description = toPlainText(item.description);
      }
      return entry;
    }),
  };
}

/**
 * Builds Service + OfferCatalog schema for a provider dossier page.
 * Explicitly omits fake AggregateRating / reviewCount.
 */
export function buildProviderSchema(brand: BrandLike, plans: PlanLike[] = []): Record<string, unknown> {
  const displayName = toPlainText(brand.brand ?? brand.name ?? brand.slug);
  const profileUrl = canonicalUrl(`/providers/${brand.slug}/`);
  const descriptionParts = [
    `${displayName}网络代理服务参考档案`,
    brand.lineType ? `线路类型：${brand.lineType}` : '',
    brand.protocol ? `支持协议：${brand.protocol}` : '',
    brand.summary ?? brand.description ?? '',
  ].filter(Boolean);

  const offers = plans
    .map((plan) => {
      const price =
        typeof plan.originalPriceCny === 'number'
          ? plan.originalPriceCny
          : typeof plan.priceCny === 'number'
            ? plan.priceCny
            : null;
      if (price === null || Number.isNaN(price)) return null;

      const billing = plan.billing ?? plan.billingCycle ?? 'monthly';
      const offer: Record<string, unknown> = {
        '@type': 'Offer',
        name: toPlainText(plan.name),
        price: Number(price.toFixed(2)),
        priceCurrency: 'CNY',
        url: profileUrl,
        availability: 'https://schema.org/InStock',
        category: billing,
      };
      if (plan.trafficLabel || typeof plan.trafficGb === 'number') {
        offer.description = toPlainText(
          plan.trafficLabel ?? `${plan.trafficGb}GB`
        );
      }
      return offer;
    })
    .filter((o): o is Record<string, unknown> => o !== null);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${profileUrl}#service`,
    name: displayName,
    url: profileUrl,
    serviceType: 'Proxy and Network Acceleration Service',
    description: toPlainText(descriptionParts.join('；')),
    provider: {
      '@type': 'Organization',
      name: displayName,
      ...(brand.officialUrl ? { url: brand.officialUrl } : {}),
    },
    areaServed: 'CN',
  };

  if (offers.length > 0) {
    schema.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: `${displayName} 2026-12 参考套餐目录`,
      itemListElement: offers,
    };
  }

  return schema;
}

export function buildArticleSchema(input: ArticleSchemaInput): Record<string, unknown> {
  const url = canonicalUrl(input.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: toPlainText(input.title),
    description: toPlainText(input.description),
    mainEntityOfPage: url,
    url,
    image: input.image ? canonicalUrl(input.image) : DEFAULT_OG_IMAGE,
    inLanguage: 'zh-CN',
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/about/`,
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}
