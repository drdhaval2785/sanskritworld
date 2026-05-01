import React from 'react'
import Script from 'next/script'
import { LeftSidebar } from '@/components/legacy/LeftSidebar'
import { Header } from '@/components/legacy/Header'
import { Footer } from '@/components/legacy/Footer'
import { LegacySliderInit } from '@/components/legacy/LegacySliderInit'
import './styles.css'

export const metadata = {
  title: 'Sanskritworld',
  description: 'The best books in sanskrit literature like gita, veda, upanishad etc under one roof',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="Content-Language" content="HI" />
        <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
        {/* Legacy stylesheets — copied from old PHP site */}
        <link rel="stylesheet" href="/legacy/styles/frontstyle.css" />
        <link rel="stylesheet" href="/legacy/slider/nivo-slider.css" />
        <link rel="stylesheet" href="/legacy/bookslider/slides.min.jquery.css" />
        <link rel="stylesheet" href="/legacy/superfish_menu/css/superfish.css" />
        <link rel="stylesheet" href="/legacy/superfish_menu/css/superfish-vertical.css" />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              /* Constrain Payload-served covers to legacy thumbnail size (orig used phpthumb at 66x66) */
              ul.slider li img.thumbimg { width: 66px; height: 66px; object-fit: cover; }
              /* Listview cover — orig phpthumb served 260x140 inside a 130px-wide listcol2 */
              .listcol2 .thumbimg { max-width: 130px; max-height: 140px; width: auto; height: auto; display: block; margin: 0 auto; }
              /* Newsletter subscribe button — legacy CSS narrows submit to 39px */
              .newsletter input[type="submit"],
              .newsletter input[type="submit"].button { width: auto !important; padding: 4px 10px !important; }
              .newsletter .clear { clear: both; height: auto; margin-top: 6px; }
              .newsletter input[type="email"] { width: 95% !important; margin-bottom: 4px; border: 1px solid #D2D2D2; border-radius: 5px; padding: 3px; height: 23px; font-size: 11px; }
            `,
          }}
        />
      </head>
      <body id="body-main">
        <div id="wrapper">
          <Header />
          <div id="centerpart">
            <LeftSidebar />
            {children}
          </div>
        </div>
        <Footer />
        {/* Legacy JS — beforeInteractive guarantees load order per Next.js docs */}
        <Script src="/legacy/js/jquery.min.js" strategy="beforeInteractive" />
        <Script src="/legacy/slider/jquery.nivo.slider.js" strategy="beforeInteractive" />
        <Script src="/legacy/bookslider/slides.min.jquery.js" strategy="beforeInteractive" />
        <Script src="/legacy/superfish_menu/js/superfish.js" strategy="beforeInteractive" />
        <Script src="/legacy/superfish_menu/js/hoverIntent.js" strategy="beforeInteractive" />
        <Script src="/legacy/superfish_menu/js/supersubs.js" strategy="beforeInteractive" />
        <LegacySliderInit />
      </body>
    </html>
  )
}
