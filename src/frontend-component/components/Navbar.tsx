'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import LocaleSwitcher from '@/frontend-component/components/locale/LocaleSwitcher'
import MobileNavMenu from '@/frontend-component/components/MobileNavMenu'
import { isNavItemActive, mainNavItems } from '@/frontend-component/config/navigation'
import { EMessage } from '@/i18n/request'

export default function Navbar() {
  const pathname = usePathname()
  const t = useTranslations(EMessage.NAVBAR)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <nav className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/home" className="text-lg font-bold text-text-primary">
          {t('brand')}
        </Link>

        <div className="flex items-center gap-3">
          <ul className="hidden items-center gap-1 lg:flex">
            {mainNavItems.map((item) => {
              const isActive = isNavItemActive(pathname, item.href)

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`rounded-md px-3 py-2 text-base font-medium transition-colors ${
                      isActive
                        ? 'text-text-primary underline underline-offset-4'
                        : 'text-text-secondary hover:text-text-primary hover:underline hover:underline-offset-4'
                    }`}
                  >
                    {t(item.labelKey)}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="hidden lg:block">
            <LocaleSwitcher />
          </div>

          <MobileNavMenu />
        </div>
      </nav>
    </header>
  )
}
