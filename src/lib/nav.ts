// @polsia:user-owned — app navigation rendered by SiteNav/SiteFooter and read by
// the sitemap. Edit it as pages are added or removed.
// This list is a convenience, not module registration.

export type NavGroup = 'primary' | 'secondary' | 'footer';

export interface NavItem {
  /** Visible link text. */
  label: string;
  /** App route, e.g. '/' or '/dashboard'. */
  href: string;
  /** Where it renders: top-nav 'primary'/'secondary', or 'footer'. */
  group: NavGroup;
  /** Group `primary` items into a dropdown: items sharing a `menu` value collapse
   *  into one "<menu> ⌄" top-bar slot (e.g. `menu: 'Resources'` on Blog/Docs/
   *  Changelog). Keeps the bar short. Ignored for 'secondary'/'footer'. */
  menu?: string;
  /** When true, render only if a session exists (see site-nav.tsx). */
  requiresAuth?: boolean;
  /** Sort key within a group (ascending); unordered items fall to the end. */
  order?: number;
}

// Keep the bar short: ~3-5 primary slots, group the tail with `menu`, push the
// rest to 'footer' (SiteNav overflows extras into a "More" dropdown). Example:
//   { label: 'Pricing', href: '/pricing', group: 'primary' },
//   { label: 'Blog',    href: '/blog',    group: 'primary', menu: 'Resources' },
//   { label: 'Docs',    href: '/docs',    group: 'primary', menu: 'Resources' },
//   { label: 'Sign in', href: '/login',   group: 'secondary' },
export const navItems: NavItem[] = [
  { label: 'Home', href: '/', group: 'primary', order: 0 },
  { label: 'Request support', href: '/request', group: 'primary', order: 1 },
  { label: 'IT consulting', href: '/it-consulting', group: 'primary', order: 2 },
  { label: 'All guides', href: '/guides', group: 'primary', menu: 'Guides', order: 3 },
  { label: 'Blog', href: '/blog', group: 'primary', order: 8 },
  { label: 'Wi-Fi guide', href: '/wifi-help', group: 'primary', menu: 'Guides', order: 4 },
  {
    label: 'Slow computer guide',
    href: '/slow-computer-help',
    group: 'primary',
    menu: 'Guides',
    order: 5,
  },
  { label: 'Printer guide', href: '/printer-help', group: 'primary', menu: 'Guides', order: 6 },
  { label: 'FAQ', href: '/faq', group: 'primary', menu: 'Guides', order: 9 },
];
