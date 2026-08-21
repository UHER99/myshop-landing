'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Menu, X, User as UserIcon, LogOut, LogIn, UserPlus } from 'lucide-react'
import { useCallback, useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import LocaleSwitcher from '@/frontend-component/components/locale/LocaleSwitcher'
import { getNavItems, isNavItemActive } from '@/frontend-component/config/navigation'
import { logout } from '@/frontend-component/lib/auth-client'
import { EMessage } from '@/i18n/request'
import { Button } from '@/frontend-component/shared/components/atoms/Button'
import type { User } from '@/payload-types'

interface MobileNavMenuProps {
  user: User | null
}

export default function MobileNavMenu({ user }: MobileNavMenuProps) {
  const menuId = useId()
  const [open, setOpen] = useState(false)
  const [rendered, setRendered] = useState(false)
  const t = useTranslations(EMessage.NAVBAR)

  const close = useCallback(() => setOpen(false), [])

  const toggle = useCallback(() => {
    if (open) {
      close()
      return
    }
    setRendered(true)
    requestAnimationFrame(() => setOpen(true))
  }, [open, close])

  const handleTransitionEnd = useCallback(() => {
    if (!open) setRendered(false)
  }, [open])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open, close])

  return (
    <div className="lg:hidden">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={open ? t('closeMenu') : t('openMenu')}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </Button>

      {rendered && typeof document !== 'undefined'
        ? createPortal(
            <div className="lg:hidden" role="presentation">
              <button
                type="button"
                aria-label={t('closeMenu')}
                onClick={close}
                className={`fixed inset-0 z-[60] bg-black/15 transition-opacity duration-300 ${
                  open ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              />
              <aside
                id={menuId}
                onTransitionEnd={handleTransitionEnd}
                className={`fixed top-0 right-0 z-[70] flex h-full w-[min(300px,85vw)] flex-col border-l border-border bg-white shadow-xl transition-transform duration-300 ease-in-out ${
                  open ? 'translate-x-0' : 'translate-x-full'
                }`}
              >
                <MobileSidebarInner onClose={close} user={user} />
              </aside>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}

function MobileSidebarInner({
  onClose,
  user,
}: Readonly<{ onClose: () => void; user: User | null }>) {
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations(EMessage.NAVBAR)
  const [loggingOut, setLoggingOut] = useState(false)
  const navItems = getNavItems(Boolean(user))

  const handleLogout = async () => {
    try {
      setLoggingOut(true)
      await logout()
      onClose()
      router.push('/home')
      router.refresh()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-border px-4 py-4">
        <Link href="/home" onClick={onClose} className="text-lg font-bold text-text-primary">
          {t('brand')}
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t('closeMenu')}
          onClick={onClose}
        >
          <X aria-hidden />
        </Button>
      </div>

      {user && (
        <div className="border-b border-border bg-neutral-50 px-4 py-3">
          <p className="truncate text-sm font-semibold text-text-primary">{user.name}</p>
          <p className="truncate text-xs text-text-secondary">{user.email}</p>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={t('menu')}>
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = isNavItemActive(pathname, item.href)

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`block rounded-md px-3 py-2 text-base font-medium ${
                    isActive
                      ? 'bg-primary-light text-text-primary font-semibold'
                      : 'text-text-secondary hover:bg-primary-light hover:text-text-primary'
                  }`}
                >
                  {t(item.labelKey)}
                </Link>
              </li>
            )
          })}

          {user && (
            <li>
              <Link
                href="/profile"
                onClick={onClose}
                className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-base font-medium ${
                  isNavItemActive(pathname, '/profile')
                    ? 'bg-primary-light text-text-primary font-semibold'
                    : 'text-text-secondary hover:bg-primary-light hover:text-text-primary'
                }`}
              >
                <UserIcon className="size-4" />
                <span>{t('profile')}</span>
              </Link>
            </li>
          )}
        </ul>

        {!user && (
          <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4">
            <Button variant="outline" className="w-full justify-start gap-2" asChild>
              <Link href="/login" onClick={onClose}>
                <LogIn className="size-4" />
                {t('login')}
              </Link>
            </Button>
            <Button className="w-full justify-start gap-2" asChild>
              <Link href="/register" onClick={onClose}>
                <UserPlus className="size-4" />
                {t('register')}
              </Link>
            </Button>
          </div>
        )}
      </nav>

      {user && (
        <div className="border-t border-border p-3">
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut className="size-4 text-red-500" />
            <span>{loggingOut ? 'Logging out...' : t('logout')}</span>
          </button>
        </div>
      )}

      <div className="border-t border-border p-4">
        <LocaleSwitcher />
      </div>
    </>
  )
}
