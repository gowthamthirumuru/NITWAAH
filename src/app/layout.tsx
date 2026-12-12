import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Instrument_Serif,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSiteUrl } from "@/lib/env";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563A8",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NIT Warangal Alumni Association · Hyderabad Chapter (NITWAAH)",
    template: "%s · NITWAAH",
  },
  description:
    "Official digital home for NIT Warangal (RECW) alumni living and leading in Hyderabad — www.nitwaah.in. Events, alumni directory, relocation desk, and 3D campus monograph.",
  keywords: [
    "NIT Warangal",
    "RECW",
    "NITWAAH",
    "NIT Warangal Alumni Association",
    "Hyderabad Chapter",
    "Alumni Directory",
  ],
  authors: [{ name: "NITWAAH Hyderabad Chapter", url: siteUrl }],
  creator: "NIT Warangal Alumni Association · Hyderabad Chapter",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "NITWAAH · NIT Warangal Alumni Hyderabad",
    title: "NIT Warangal Alumni Association · Hyderabad Chapter",
    description:
      "Built in the heritage of NIT Warangal's iconic blue-and-white campus facade for alumni across Greater Hyderabad.",
    images: [
      {
        url: "/images/editorial/warangal-campus-1959.jpg",
        alt: "NIT Warangal Academic Colonnade & Heritage Campus",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NIT Warangal Alumni Association · Hyderabad Chapter (NITWAAH)",
    description:
      "Connect with RECW & NIT Warangal alumni across Greater Hyderabad. Events, searchable directory, and mentorship.",
    images: ["/images/editorial/warangal-campus-1959.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0F172A]">
        <MotionProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
