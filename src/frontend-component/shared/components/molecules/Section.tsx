import type { ReactNode } from 'react'

import { cn } from '@/frontend-component/lib/utils'

export type SectionProps = Readonly<{
  children: ReactNode
  className?: string
  contentClassName?: string
  'aria-label'?: string
}>

export function Section({
  children,
  className,
  contentClassName,
  'aria-label': ariaLabel,
}: SectionProps) {
  return (
    <section aria-label={ariaLabel} className={cn('relative', className)}>
      <div className={cn('relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6', contentClassName)}>
        {children}
      </div>
    </section>
  )
}
