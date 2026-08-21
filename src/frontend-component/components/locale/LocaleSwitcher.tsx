'use client'

import { useLocale, useTranslations } from 'next-intl'
import { EMessage } from '@/i18n/request'
import LocaleSwitcherSelect from './LocaleSwitcherSelect'

export default function LocaleSwitcher() {
  const t = useTranslations(EMessage.LANGUAGE)
  const locale = useLocale()

  return (
    <LocaleSwitcherSelect
      defaultValue={locale}
      items={[
        { value: 'en', label: t('en') },
        { value: 'lao', label: t('lao') },
      ]}
      label={t('label')}
    />
  )
}
