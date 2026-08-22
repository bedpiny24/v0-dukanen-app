import type { Metadata, Viewport } from "next"
import { Inter, Noto_Sans_Arabic } from "next/font/google"
import Script from "next/script"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import "./globals.css"
import { Providers } from "./providers"
import { ErrorBoundary } from "@/components/error-boundary"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://dukanen.com"),
  title: "Dukanen | دكانين - South Sudan Marketplace",
  description:
    "Buy and sell products safely in South Sudan. Electronics, Food, Fashion, Agriculture, Services, and more. Verified sellers, secure transactions.",
  keywords: [
    "South Sudan",
    "marketplace",
    "buy and sell",
    "e-commerce",
    "shopping",
    "classifieds",
    "Juba",
    "Sudan",
  ],
  generator: "v0.app",
  manifest: "/manifest.json",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "Dukanen دكانين",
    description: "South Sudan's leading online marketplace",
    url: "https://dukanen.com",
    siteName: "Dukanen",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Dukanen Marketplace",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dukanen دكانين",
    description: "South Sudan's leading online marketplace",
    images: ["/og-image.png"],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#22A355",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <meta name="description" content={metadata.description ?? ""} />
        <meta
          name="keywords"
          content={
            typeof metadata.keywords === "string"
              ? metadata.keywords
              : metadata.keywords?.join(", ") ?? ""
          }
        />
        <link rel="canonical" href="https://dukanen.com" />
      </head>
      <body
        className={`${inter.variable} ${notoArabic.variable} font-sans antialiased`}
      >
        <ErrorBoundary>
          <Providers>{children}</Providers>
          {process.env.NODE_ENV === "production" && <Analytics />}
          <SpeedInsights />
        </ErrorBoundary>

        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}', { anonymize_ip: true });
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
