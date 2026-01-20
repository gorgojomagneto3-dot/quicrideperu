// ========================================
// 🇵🇪 QUICKRIDE PERÚ - LAYOUT PRINCIPAL
// "Estrategia mundial, corazón peruano"
// ========================================

import type { Metadata, Viewport } from "next";
import { Outfit, Space_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

// Tipografía distintiva - Outfit es moderna y amigable
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#D91023",
};

export const metadata: Metadata = {
  title: "QuickRide Perú 🇵🇪 | Viaja Barato en Lima",
  description: "Por peruanos, para peruanos. Precios 50% más bajos que Uber y Yango. Conductores: 0% comisión el primer mes. WhatsApp: +51 944 507 095",
  keywords: ["taxi lima", "uber peru", "yango peru", "transporte lima", "viajes baratos lima", "quickride", "taxi barato"],
  authors: [{ name: "QuickRide Perú" }],
  creator: "QuickRide Perú",
  publisher: "QuickRide Perú",
  formatDetection: {
    telephone: true,
  },
  openGraph: {
    title: "QuickRide Perú 🇵🇪 | Viaja 50% Más Barato",
    description: "Hecho en Perú, para peruanos. La revolución del transporte limeño.",
    type: "website",
    locale: "es_PE",
    siteName: "QuickRide Perú",
  },
  twitter: {
    card: "summary_large_image",
    title: "QuickRide Perú 🇵🇪",
    description: "Viaja más barato, vive mejor. Precios 50% más bajos.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-PE">
      <body
        className={`${outfit.variable} ${spaceMono.variable} font-sans antialiased`}
      >
        {children}
        <Toaster 
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1C1917',
              color: '#fff',
              borderRadius: '16px',
              padding: '16px 20px',
              fontSize: '15px',
              fontWeight: 500,
              border: '1px solid rgba(255,255,255,0.1)',
            },
            success: {
              iconTheme: {
                primary: '#22C55E',
                secondary: '#fff',
              },
              style: {
                borderLeft: '4px solid #22C55E',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
              style: {
                borderLeft: '4px solid #EF4444',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
