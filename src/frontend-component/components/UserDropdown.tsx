'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { EMessage } from '@/i18n/request'
import { logout } from '@/frontend-component/lib/auth-client'
import type { User, Media } from '@/payload-types'
import { User as UserIcon, LogOut, ChevronDown } from 'lucide-react'

interface UserDropdownProps {
  user: User
}

export default function UserDropdown({ user }: UserDropdownProps) {
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const t = useTranslations(EMessage.NAVBAR)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const handleLogout = async () => {
    try {
      setLoggingOut(true)
      await logout()
      setOpen(false)
      router.push('/home')
      router.refresh()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setLoggingOut(false)
    }
  }

  const avatarMedia = typeof user.avatar === 'object' && user.avatar !== null ? (user.avatar as Media) : null
  const avatarUrl = avatarMedia?.url

  const getInitials = (name: string) => {
    if (!name) return 'U'
    const parts = name.trim().split(' ')
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center gap-2 rounded-full p-1 transition-all hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-text-primary/20"
      >
        <div className="relative flex size-9 items-center justify-center overflow-hidden rounded-full border border-border bg-neutral-100 font-semibold text-text-primary">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={user.name || 'User Avatar'}
              fill
              sizes="36px"
              className="object-cover"
            />
          ) : (
            <span className="text-xs">{getInitials(user.name)}</span>
          )}
        </div>
        <ChevronDown className={`size-4 text-text-secondary transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-border bg-white p-1.5 shadow-lg ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-text-primary">{user.name}</p>
            <p className="truncate text-xs text-text-secondary">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text-primary transition-colors hover:bg-primary-light"
            >
              <UserIcon className="size-4 text-text-secondary" />
              <span>{t('profile')}</span>
            </Link>

            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              <LogOut className="size-4 text-red-500" />
              <span>{loggingOut ? 'Logging out...' : t('logout')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
