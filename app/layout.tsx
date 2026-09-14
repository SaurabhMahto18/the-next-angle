import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import SiteShell from "./SiteShell";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://thenextangle.vercel.app"),

  title: {
    default: "the next angle.",
    template: "%s | the next angle.",
  },

  description:
    "Stories, ideas and perspectives that help you see the world differently.",

  keywords: [
    "the next angle",
    "news",
    "stories",
    "culture",
    "technology",
    "ideas",
    "perspectives",
  ],

  authors: [
    {
      name: "the next angle.",
    },
  ],

  creator: "the next angle.",
  publisher: "the next angle.",

  alternates: {
    canonical: "https://thenextangle.vercel.app",
  },

  openGraph: {
    type: "website",
    url: "https://thenextangle.vercel.app",
    siteName: "the next angle.",
    title: "the next angle.",
    description:
      "Stories, ideas and perspectives that help you see the world differently.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "the next angle.",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "the next angle.",
    description:
      "Stories, ideas and perspectives that help you see the world differently.",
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteShell>{children}</SiteShell>

        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
          `}
        </Script>

        <Analytics />
      </body>
    </html>
  );
}