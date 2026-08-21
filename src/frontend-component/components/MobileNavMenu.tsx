'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Menu, X } from 'lucide-react'
import { useCallback, useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import LocaleSwitcher from '@/frontend-component/components/locale/LocaleSwitcher'
import { isNavItemActive, mainNavItems } from '@/frontend-component/config/navigation'
import { EMessage } from '@/i18n/request'
import { Button } from '@/frontend-component/shared/components/atoms/Button'

export default function MobileNavMenu() {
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
                className={`fixed top-0 right-0 z-[70] flex h-full w-[min(280px,85vw)] flex-col border-l border-border bg-white shadow-xl transition-transform duration-300 ease-in-out ${
                  open ? 'translate-x-0' : 'translate-x-full'
                }`}
              >
                <MobileSidebarInner onClose={close} />
              </aside>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}

function MobileSidebarInner({ onClose }: Readonly<{ onClose: () => void }>) {
  const pathname = usePathname()
  const t = useTranslations(EMessage.NAVBAR)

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

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={t('menu')}>
        <ul className="flex flex-col gap-1">
          {mainNavItems.map((item) => {
            const isActive = isNavItemActive(pathname, item.href)

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`block rounded-md px-3 py-2 text-base font-medium ${
                    isActive
                      ? 'bg-primary-light text-text-primary'
                      : 'text-text-secondary hover:bg-primary-light hover:text-text-primary'
                  }`}
                >
                  {t(item.labelKey)}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-4">
        <LocaleSwitcher />
      </div>
    </>
  )
}
