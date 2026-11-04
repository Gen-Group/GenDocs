/** Top-level site links: the header on wide screens, the drawer on narrow ones. */
export const primaryNav = [
  { to: '/', labelKey: 'navHome', end: true },
  { to: '/docs', labelKey: 'navDocs', end: false },
  { to: '/about', labelKey: 'navAbout', end: false },
] as const
