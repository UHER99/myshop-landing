import { getTranslations } from 'next-intl/server'
import { EMessage } from '@/i18n/request'
import { Section } from '@/frontend-component/shared/components/molecules/Section'

export default async function AboutUsPageContent() {
  const t = await getTranslations(EMessage.ABOUT_US)

  return (
    <Section aria-label={t('title')}>
      <h1 className="text-4xl font-bold tracking-tight text-text-primary">{t('title')}</h1>
      <p className="mt-4 max-w-2xl text-lg text-text-secondary">{t('body')}</p>
    </Section>
  )
}
