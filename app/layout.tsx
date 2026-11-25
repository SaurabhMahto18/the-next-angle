import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import SiteShell from "./SiteShell";
import PWARegister from "./PWARegister";
import MobileBottomNavigation from "./MobileBottomNavigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://thenextangle.vercel.app"),

  title: {
    default: "The Next Angle News | See The Story Differently",
    template: "%s | The Next Angle",
  },

  description:
    "The Next Angle brings India news, stories, ideas, explainers and perspectives with a different angle. Go beyond the headline and see the story differently.",

  keywords: [
    "The Next Angle",
    "The Next Angle India News",
    "India news",
    "latest India news",
    "Indian news",
    "news and stories",
    "news explainers",
    "news analysis",
    "current affairs India",
    "technology news India",
    "business news India",
    "culture news India",
    "career news India",
    "science news India",
    "lifestyle news India",
    "geopolitics",
  ],

  authors: [
    {
      name: "The Next Angle",
      url: "https://thenextangle.vercel.app",
    },
  ],

  creator: "The Next Angle",
  publisher: "The Next Angle",

  applicationName: "The Next Angle",

  category: "news",

  classification: "News & Information",

  referrer: "origin-when-cross-origin",

  alternates: {
    canonical: "https://thenextangle.vercel.app",
  },

  manifest: "/manifest.webmanifest",

  appleWebApp: {
    capable: true,
    title: "The Next Angle",
    statusBarStyle: "black-translucent",
  },

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://thenextangle.vercel.app",
    siteName: "The Next Angle",
    title: "The Next Angle News | See The Story Differently",
    description:
      "India news, stories, ideas and explainers with a different angle. Go beyond the headline and see the story differently.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "The Next Angle — See The Story Differently",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "The Next Angle News | See The Story Differently",
    description:
      "The Next Angle India news, stories, ideas and explainers with a different angle.",
    images: ["/opengraph-image"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: [
      {
        url: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],

    apple: [
      {
        url: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#0A0A0A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PWARegister />

        <div className="pb-[calc(66px+env(safe-area-inset-bottom))] xl:pb-0">
          <SiteShell>{children}</SiteShell>
        </div>

        <MobileBottomNavigation />

        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="lazyOnload"
            />

            <Script id="google-analytics" strategy="lazyOnload">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
