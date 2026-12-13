import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.AUTH_URL ?? "https://www.musawo.ug"),
  title: {
    default: "Musawo Training Center - Healthcare Training in Uganda",
    template: "%s | Musawo Training Center",
  },
  description:
    "Hybrid healthcare training with 70% hands-on practicals in our skills lab. Courses in nursing care, childcare, mental health and life support. November 2026 intake now open. Licensed instructors, flexible payments, job placement support.",
  keywords: [
    "healthcare training Uganda",
    "nursing care certificate Uganda",
    "caregiver course Kampala",
    "Musawo Training Center",
    "health worker certification Uganda",
    "hybrid online training Uganda",
    "medical home care training",
    "childcare certificate Uganda",
    "mental health support course",
    "basic life support Uganda",
    "first aid training Kampala",
  ],
  authors: [{ name: "Musawo Training Center", url: "https://www.musawo.ug" }],
  creator: "Musawo Training Center",
  publisher: "Musawo Training Center",
  openGraph: {
    type: "website",
    locale: "en_UG",
    url: "https://www.musawo.ug",
    siteName: "Musawo Training Center",
    title: "Musawo Training Center - Healthcare Training in Uganda",
    description:
      "Hybrid healthcare training with 70% hands-on practicals. Courses in nursing care, childcare, mental health and life support. November 2026 intake now open.",
    images: [
      {
        url: "/assets/images/hero-training-classroom-1.jpg",
        width: 1200,
        height: 630,
        alt: "Musawo Training Center healthcare skills lab",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Musawo Training Center - Healthcare Training in Uganda",
    description:
      "Hybrid healthcare training with 70% hands-on practicals. November 2026 intake now open.",
    images: ["/assets/images/hero-training-classroom-1.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MTC",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    shortcut: "/favicon.ico",
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B6B5D",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={geistSans.variable} suppressHydrationWarning>
      <head>
        <link rel="canonical" href={process.env.AUTH_URL ?? "https://www.musawo.ug"} />
      </head>
      <body className="bg-white text-body-text antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
