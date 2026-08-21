'use client'

import { ChevronDown } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState, useTransition } from 'react'
import { Locale } from '@/i18n/config'
import { setUserLocale } from '@/frontend-component/shared/services/locale/LocaleServer'

const chevronClass =
  'h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-in-out motion-reduce:transition-none'

const menuTransitionClass = 'transition-all duration-200 ease-out motion-reduce:transition-none'

const triggerClass =
  'inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-sm font-medium uppercase tracking-wide text-text-secondary transition-colors hover:bg-neutral-50 disabled:pointer-events-none disabled:opacity-60 lg:w-auto'

const optionClass =
  'block w-full rounded-md px-4 py-2.5 text-left text-sm text-text-secondary transition-colors hover:underline hover:underline-offset-4 disabled:pointer-events-none disabled:opacity-60'

const activeOptionClass =
  'block w-full rounded-md px-4 py-2.5 text-left text-sm text-text-primary underline underline-offset-4 disabled:pointer-events-none disabled:opacity-60'

function getLocaleShortLabel(value: string) {
  if (value === 'lao') {
    return 'LAO'
  }
  return 'EN'
}

type Props = {
  defaultValue: string
  items: Array<{ value: string; label: string }>
  label: string
}

type LocaleSwitcherTriggerProps = Readonly<{
  open: boolean
  onToggle: () => void
  currentValue: string
  label: string
  triggerId: string
  controlsId: string
  disabled: boolean
}>

function LocaleSwitcherTrigger({
  open,
  onToggle,
  currentValue,
  label,
  triggerId,
  controlsId,
  disabled,
}: LocaleSwitcherTriggerProps) {
  return (
    <button
      type="button"
      id={triggerId}
      aria-label={label}
      aria-expanded={open}
      aria-controls={controlsId}
      aria-haspopup="true"
      onClick={onToggle}
      disabled={disabled}
      className={triggerClass}
    >
      <span>{getLocaleShortLabel(currentValue)}</span>
      <ChevronDown className={`${chevronClass} ${open ? 'rotate-180' : ''}`} aria-hidden />
    </button>
  )
}

type LocaleOptionButtonProps = Readonly<{
  label: string
  selected: boolean
  disabled: boolean
  onClick: () => void
}>

function LocaleOptionButton({ label, selected, disabled, onClick }: LocaleOptionButtonProps) {
  return (
    <button
      type="button"
      aria-current={selected ? 'true' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={selected ? activeOptionClass : optionClass}
    >
      {label}
    </button>
  )
}

export default function LocaleSwitcherSelect({ defaultValue, items, label }: Props) {
  const menuId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [rendered, setRendered] = useState(false)
  const [isPending, startTransition] = useTransition()

  const currentItem = items.find((item) => item.value === defaultValue) ?? items[0]

  const close = useCallback(() => setOpen(false), [])

  const openMenu = useCallback(() => {
    setRendered(true)
    requestAnimationFrame(() => setOpen(true))
  }, [])

  const toggle = useCallback(() => {
    if (open) {
      close()
    } else {
      openMenu()
    }
  }, [open, close, openMenu])

  const handleTransitionEnd = useCallback(() => {
    if (!open) setRendered(false)
  }, [open])

  const onSelect = useCallback(
    (value: string) => {
      if (value === defaultValue || isPending) {
        close()
        return
      }

      const locale = value as Locale
      close()
      startTransition(async () => {
        await setUserLocale(locale)
        window.location.reload()
      })
    },
    [close, defaultValue, isPending, startTransition],
  )

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        close()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open, close])

  return (
    <div ref={containerRef} className="relative w-full lg:w-auto">
      <LocaleSwitcherTrigger
        open={open}
        onToggle={toggle}
        currentValue={currentItem.value}
        label={label}
        triggerId={`${menuId}-trigger`}
        controlsId={`${menuId}-menu`}
        disabled={isPending}
      />

      {rendered ? (
        <ul
          id={`${menuId}-menu`}
          aria-label={label}
          onTransitionEnd={handleTransitionEnd}
          className={`absolute right-0 z-50 min-w-[160px] rounded-md border border-border bg-white py-1 shadow-lg ${menuTransitionClass} top-full mt-1 ${
            open
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-1 opacity-0'
          }`}
        >
          {items.map((item) => (
            <li key={item.value}>
              <LocaleOptionButton
                label={item.label}
                selected={item.value === defaultValue}
                disabled={isPending}
                onClick={() => onSelect(item.value)}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
