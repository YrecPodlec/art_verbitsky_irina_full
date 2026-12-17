import "./globals.css";
import React from "react";
import type {Metadata, Viewport} from "next";
import localFont from "next/font/local";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {getMessages, setRequestLocale} from "next-intl/server";
import {notFound} from "next/navigation";
import {routing} from "@/i18n/routing";
import {site} from "@/app/[locale]/shared/config/site";
import {SiteHeader} from '@/app/[locale]/widgets/siteHeader';
import {FixedHeaderShell} from '@/app/[locale]/shared/UI/fixedHeaderShell/FixedHeaderShell';
import {ImageInteractionGuard} from '@/app/[locale]/shared/UI/imageInteractionGuard/ImageInteractionGuard';

const interiorMain = localFont({
  src: './fonts/interior/voguersansfree.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  preload: true,
  variable: '--font-interior-main',
});

const interiorSecond = localFont({
  src: './fonts/interior/fractal.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  preload: true,
  variable: '--font-interior-second',
});

export const viewport: Viewport = {
  themeColor: '#082b22',
  colorScheme: 'dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.displayName,
  authors: [{name: site.displayName}],
  creator: site.displayName,
  publisher: site.displayName,
  formatDetection: {telephone: false, address: false},
  openGraph: {
    siteName: site.displayName,
    type: 'website',
    images: [{url: site.ogImage, width: 1200, height: 630, alt: site.displayName}],
  },
  twitter: {
    card: 'summary_large_image',
    images: [site.ogImage],
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}>) {
  const {locale} = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${interiorMain.variable} ${interiorSecond.variable}`}>
      <body>
        <a href="#main" className="skipLink">{messages.home.skip}</a>
        <ImageInteractionGuard />
        {/* Клиенту передаём только минимальные словари шапки, контактов и экрана ошибки; остальное рендерится на сервере. */}
        <NextIntlClientProvider messages={{siteHeader: messages.siteHeader, contacts: messages.contacts, errorPages: messages.errorPages}}>
          <FixedHeaderShell header={<SiteHeader />}>{children}</FixedHeaderShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
