export interface NavItem {
  label: string;
  href: string;
  role: 'rankings' | 'pricing' | 'providers' | 'articles' | 'faq' | 'tools' | 'search';
}

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterSection {
  id: string;
  heading: string;
  links: FooterLink[];
}

export const SITE = {
  name: '2027梯子测评',
  domain: '2027tiziceping.homes',
  url: 'https://2027tiziceping.homes',
  telegramHandle: '@swbl1100',
  telegramUrl: 'https://t.me/swbl1100',
  description: '聚焦2027代理服务独立测评、资费周期核对与理性选型方志。',
} as const;

export const PRIMARY_NAV: NavItem[] = [
  { label: '评测榜单', href: '/rankings/', role: 'rankings' },
  { label: '资费索引', href: '/pricing/', role: 'pricing' },
  { label: '品牌名录', href: '/providers/', role: 'providers' },
  { label: '文章总目录', href: '/articles/', role: 'articles' },
  { label: '问答中心', href: '/faq/', role: 'faq' },
  { label: '测算工具', href: '/tools/', role: 'tools' },
  { label: '站内搜索', href: '/search/', role: 'search' },
];

export const FOOTER_SECTIONS: FooterSection[] = [
  {
    id: 'core',
    heading: '核心台账',
    links: [
      { label: '首页总览', href: '/' },
      { label: '评测榜单', href: '/rankings/' },
      { label: '资费索引', href: '/pricing/' },
      { label: '品牌名录', href: '/providers/' },
    ],
  },
  {
    id: 'dossiers-a',
    heading: '品牌档案（一）',
    links: [
      { label: '环球梯', href: '/providers/huanqiuti/' },
      { label: '大佬云', href: '/providers/dalaoyun/' },
      { label: '云界线', href: '/providers/yunjixiexian/' },
    ],
  },
  {
    id: 'dossiers-b',
    heading: '品牌档案（二）',
    links: [
      { label: '闪跃', href: '/providers/shanyue/' },
      { label: '极连云', href: '/providers/jilianyun/' },
      { label: '光速云', href: '/providers/guangsuyun/' },
    ],
  },
  {
    id: 'reading',
    heading: '专题与问答',
    links: [
      { label: '文章总目录', href: '/articles/' },
      { label: '问答中心', href: '/faq/' },
    ],
  },
  {
    id: 'tools',
    heading: '对比与测算',
    links: [
      { label: '测算工具总览', href: '/tools/' },
      { label: '品牌参数对比', href: '/tools/compare/' },
      { label: '流量成本测算', href: '/tools/cost-calculator/' },
    ],
  },
  {
    id: 'policy',
    heading: '方法与说明',
    links: [
      { label: '评测方法论', href: '/methodology/' },
      { label: '商业关系披露', href: '/disclosure/' },
      { label: '关于本站', href: '/about/' },
    ],
  },
  {
    id: 'contact',
    heading: '条款与联系',
    links: [
      { label: '隐私政策', href: '/privacy/' },
      { label: '使用条款', href: '/terms/' },
      { label: '联系我们', href: '/contact/' },
    ],
  },
];
