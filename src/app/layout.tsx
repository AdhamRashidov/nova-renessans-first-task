import type { Metadata, Viewport } from "next";
import { Noto_Sans } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

const notoSans = Noto_Sans({
  // Only Latin is preloaded. Cyrillic and Latin Extended are fetched by unicode-range when a page needs them.
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-noto-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Sadax Host", template: "%s | Sadax Host" },
  description: "Domain and hosting management dashboard",
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d12" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={await getLocale()} className={notoSans.variable} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
