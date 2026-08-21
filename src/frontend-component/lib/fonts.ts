import localFont from 'next/font/local'

export const helvetica = localFont({
  src: [
    {
      path: '../../../public/fonts/HelveticaNeueLTPro-Roman.otf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/HelveticaNeueLTPro-Md.otf',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/HelveticaNeueLTPro-Bd.otf',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-helvetica',
  display: 'swap',
  preload: true,
})

export const notoLao = localFont({
  src: [
    {
      path: '../../../public/fonts/NotoSansLao-Regular.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/NotoSansLao-Bold.ttf',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-noto-lao',
  display: 'swap',
  preload: true,
})
