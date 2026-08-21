import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import Footer from '@/frontend-component/components/Footer'
import Navbar from '@/frontend-component/components/Navbar'
import { helvetica, notoLao } from '@/frontend-component/lib/fonts'
import { EMessage } from '@/i18n/request'
import { getUserLocale } from '@/frontend-component/shared/services/locale/LocaleServer'
import './globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations(EMessage.COMMON)

  return {
    title: t('title'),
    description: t('description'),
  }
}

export default async function RootLayout(props: Readonly<{ children: ReactNode }>) {
  const { children } = props
  const locale = await getUserLocale()
  const messages = await getMessages()

  return (
    <html
      lang={locale}
      className={`${helvetica.variable} ${notoLao.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Navbar />
          <main className="flex min-h-full flex-1 flex-col">{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
