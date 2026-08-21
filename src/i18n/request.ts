import { getUserLocale } from '@/frontend-component/shared/services/locale/LocaleServer'
import { getRequestConfig } from 'next-intl/server'

export enum EMessage {
  NAVBAR = 'navbar',
  HOME = 'home',
  ABOUT_US = 'about-us',
  LANGUAGE = 'language',
  COMMON = 'common',
  FOOTER = 'footer',
}

const messagesFolders = Object.values(EMessage)

export default getRequestConfig(async () => {
  const locale = await getUserLocale()

  const messages = Object.fromEntries(
    await Promise.all(
      messagesFolders.map(async (feature) => {
        try {
          const languageModule = await import(`../../messages/${feature}/${locale}.json`)
          return [feature, languageModule.default]
        } catch {
          return [feature, {}]
        }
      }),
    ),
  )

  return {
    locale,
    messages,
  }
})
