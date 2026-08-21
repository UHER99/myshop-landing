// Always visible to everyone
export const publicNavItems = [
  { href: '/home', labelKey: 'home' },
] as const

// Only visible when logged in, inserted between Home and About
export const authNavItems = [
  { href: '/products', labelKey: 'products' },
] as const

// "About" is always last
export const lastNavItems = [
  { href: '/about-us', labelKey: 'aboutUs' },
] as const

export const mainNavItems = [
  ...publicNavItems,
  ...authNavItems,
  ...lastNavItems,
] as const

export type MainNavLabelKey = (typeof mainNavItems)[number]['labelKey']

export function getNavItems(isLoggedIn: boolean) {
  if (isLoggedIn) {
    // Home | Products | About
    return [...publicNavItems, ...authNavItems, ...lastNavItems]
  }
  // Home | About
  return [...publicNavItems, ...lastNavItems]
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/home') {
    return pathname === '/home' || pathname === '/'
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}
