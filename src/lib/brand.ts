// @polsia:user-owned — brand identity. Edit freely. `site.ts` re-exports
// siteName/siteDescription; `manifest.ts` + `opengraph-image.tsx` read `brandVisual`.

export const siteName = 'ByteHarbor';
export const siteDescription = 'Practical IT help for individuals and small businesses across the U.S., from safe DIY troubleshooting to IT consulting.';

// PWA + social-share colors. HEX only (CSS variables aren't readable here) — set
// them to match the theme you define in src/app/brand-theme.css. The starter
// values are achromatic placeholders, not a palette.
export const brandVisual = {
  /** PWA browser-UI / status-bar color — usually your background or primary. */
  themeColor: '#f4f1e8',
  /** PWA splash + install background. */
  backgroundColor: '#f4f1e8',
  /** Social-share (OG/Twitter) image. */
  og: {
    background: '#203f43',
    foreground: '#f4f1e8',
    /** Second line under the site name; '' hides it. */
    tagline: 'Practical IT help, from quick fixes to expert support',
    /** Optional https PNG/JPEG background photo; '' keeps the plain-color card. */
    image: '',
  },
} as const;
