import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/lib/cartContext";
import { ThemeProvider } from "@/lib/themeContext";
import CursorGlow from "@/components/CursorGlow";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pomi Burger — Big bites. Zero small talk.",
  description: "Meet your new burger obsession. Smash burgers, crispy sides, and a little beautiful chaos from Pomi Burger.",
  applicationName: "Pomi Burger",
  openGraph: {
    title: "Pomi Burger — Big bites. Zero small talk.",
    description: "A little messy. A lot worth it.",
    type: "website",
    siteName: "Pomi Burger",
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#111214",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <ThemeProvider>
          <CartProvider>
            <CursorGlow />
            {children}
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
