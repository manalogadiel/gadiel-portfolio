import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Gadiel Manalo | Console Portfolio",
  description:
    "Interactive Nintendo Switch and PlayStation inspired 3D console portfolio showcasing mobile, web, and applied AI builds by Gadiel Manalo.",
  icons: {
    icon: "/assets/logo/gm-logo.png"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className={plusJakarta.variable}>
      <body className="min-h-[100dvh] antialiased">{children}</body>
    </html>
  );
}
