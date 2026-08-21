'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import LocaleSwitcher from '@/frontend-component/components/locale/LocaleSwitcher'
import MobileNavMenu from '@/frontend-component/components/MobileNavMenu'
import UserDropdown from '@/frontend-component/components/UserDropdown'
import { getNavItems, isNavItemActive } from '@/frontend-component/config/navigation'
import { EMessage } from '@/i18n/request'
import { Button } from '@/frontend-component/shared/components/atoms/Button'
import type { User } from '@/payload-types'

interface NavbarClientProps {
  user: User | null
}

export default function NavbarClient({ user }: NavbarClientProps) {
  const pathname = usePathname()
  const t = useTranslations(EMessage.NAVBAR)
  const navItems = getNavItems(Boolean(user))

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-sm">
      <nav className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/home" className="text-xl font-bold tracking-tight text-text-primary">
          {t('brand')}
        </Link>

        {/* Desktop Nav Items */}
        <div className="flex items-center gap-6">
          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const isActive = isNavItemActive(pathname, item.href)

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-text-primary underline underline-offset-8 font-semibold'
                        : 'text-text-secondary hover:text-text-primary hover:underline hover:underline-offset-8'
                    }`}
                  >
                    {t(item.labelKey)}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="hidden items-center gap-3 lg:flex">
            <LocaleSwitcher />

            {user ? (
              <UserDropdown user={user} />
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">{t('login')}</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">{t('register')}</Link>
                </Button>
              </div>
            )}
          </div>

          <MobileNavMenu user={user} />
        </div>
      </nav>
    </header>
  )
}
