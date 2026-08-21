export const publicNavItems = [
  { href: '/home', labelKey: 'home' },
  { href: '/about-us', labelKey: 'aboutUs' },
] as const

export const authNavItems = [
  { href: '/products', labelKey: 'products' },
] as const

export const mainNavItems = [
  ...publicNavItems,
  ...authNavItems,
] as const

export type MainNavLabelKey = (typeof mainNavItems)[number]['labelKey']

export function getNavItems(isLoggedIn: boolean) {
  return isLoggedIn ? [...publicNavItems, ...authNavItems] : [...publicNavItems]
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/home') {
    return pathname === '/home' || pathname === '/'
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}
