export const mainNavItems = [
  { href: '/home', labelKey: 'home' },
  { href: '/about-us', labelKey: 'aboutUs' },
] as const

export type MainNavLabelKey = (typeof mainNavItems)[number]['labelKey']

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/home') {
    return pathname === '/home' || pathname === '/'
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}
