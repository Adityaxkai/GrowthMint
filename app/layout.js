import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata = {
  title: "GrowthMint | 3D Futuristic Digital Agency",
  description: "We build 3D Web Apps, Brands, and Growth.",
};

import ScrollProvider from "../components/ScrollProvider";

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ScrollProvider>
          {children}
        </ScrollProvider>
      </body>
    </html>
  );
}
