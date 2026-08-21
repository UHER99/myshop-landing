import { getTranslations } from 'next-intl/server'
import { EMessage } from '@/i18n/request'

export default async function Footer() {
  const t = await getTranslations(EMessage.FOOTER)
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-sm text-text-secondary">{t('copyright', { year })}</p>
      </div>
    </footer>
  )
}
