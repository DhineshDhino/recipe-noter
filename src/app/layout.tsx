import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/store/StoreProvider";
import AppNavbar from "@/components/AppNavbar";
import GlobalTimersBar from "@/components/GlobalTimersBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "What 2 Cook | Smart Culinary Recommendation & Modular Recipe System",
  description: "Smart recipe recommendations, precision ratios, and guided cooking execution.",
  applicationName: "What 2 Cook",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "What 2 Cook",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0E0F12",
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
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <StoreProvider>
          <AppNavbar />
          <div className="flex-1 pb-24 md:pb-0">{children}</div>
          <GlobalTimersBar />
        </StoreProvider>
      </body>
    </html>
  );
}
