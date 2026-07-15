import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "@/components/ui/Toaster";
import { ServiceWorker } from "@/components/ServiceWorker";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const appName = process.env.NEXT_PUBLIC_APP_NAME || "ArenaX";

export const metadata: Metadata = {
  title: {
    default: "ArenaX — Esports Tournament Platform",
    template: "%s · ArenaX",
  },
  description:
    "ArenaX is an independent tournament management platform for battle royale esports. Join Solo, Duo, and Squad tournaments with real prize pools.",
  applicationName: appName,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: appName,
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#7C3AED",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body>
        <AuthProvider>
          {children}
          <Toaster />
          <ServiceWorker />
        </AuthProvider>
      </body>
    </html>
  );
}
