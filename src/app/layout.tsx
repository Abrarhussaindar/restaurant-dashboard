import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css"; 

// Define fonts - Inter for body text, Poppins for headings
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

// Define metadata for SEO
export const metadata: Metadata = {
  title: {
    default: "RestaurantHub - Complete Restaurant Management Dashboard",
    template: "%s | RestaurantHub - Restaurant Management System"
  },
  description: "RestaurantHub is a comprehensive restaurant management dashboard designed for modern restaurants. Manage orders, inventory, staff, analytics, and customer relationships all in one place.",
  keywords: [
    "restaurant management system",
    "restaurant dashboard",
    "order management",
    "inventory management",
    "restaurant POS",
    "restaurant analytics",
    "staff management",
    "restaurant software",
    "RestaurantHub",
    "food service management",
    "restaurant operations"
  ],
  authors: [{ name: "RestaurantTech Solutions", url: "https://restauranttechsolutions.com" }],
  creator: "RestaurantTech Solutions",
  publisher: "RestaurantTech Solutions",
  category: "Restaurant Management & Operations",
  applicationName: "RestaurantHub",
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  alternates: {
    canonical: "https://restauranthub.io",
    languages: {
      'en-US': 'https://restauranthub.io',
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://restauranthub.io",
    title: "RestaurantHub - Complete Restaurant Management Dashboard",
    description: "Streamline your restaurant operations with our comprehensive management dashboard. Track orders, manage inventory, analyze performance, and grow your business.",
    siteName: "RestaurantHub",
    images: [
      {
        url: "https://restauranthub.io/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "RestaurantHub - Restaurant Management Dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@restauranthub",
    creator: "@restauranttech",
    title: "RestaurantHub - Restaurant Management Made Easy",
    description: "Complete restaurant management solution with real-time analytics, order tracking, inventory management, and staff coordination tools.",
    images: ["https://restauranthub.io/twitter-card.jpg"],
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F97316" }, // Orange theme for restaurant
    { media: "(prefers-color-scheme: dark)", color: "#EA580C" }
  ],
  verification: {
    google: "your-google-site-verification-code", // Replace with actual code
    yandex: "your-yandex-verification-code", // Replace with actual code
  },
  appleWebApp: {
    title: "RestaurantHub",
    statusBarStyle: "black-translucent",
    capable: true,
  },
  manifest: "https://restauranthub.io/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
    other: [
      { rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#F97316" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="antialiased text-gray-900 bg-gray-50 dark:text-gray-100 dark:bg-gray-900 font-inter">
        <div id="root" className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}