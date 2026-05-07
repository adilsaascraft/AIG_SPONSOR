import type { Metadata } from "next";
import { Poppins, Francois_One } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

// Fonts
const poppins = Poppins({
  variable: "--font-primary",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const francoisOne = Francois_One({
  variable: "--font-secondary",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sponsor Registration Management Software",
  description: "Managing Event Registration , Travel Registration and Accomodation Registration By Sponsor",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${francoisOne.variable} antialiased`}
      >
        {children}
         {/* =========================================
       * TOASTER
       * ========================================= */}

      <Toaster
        richColors
        position="bottom-right"
        closeButton
      />
      </body>
    </html>
  );
}
