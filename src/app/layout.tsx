import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SoundMax Pro X1 — Premium Wireless Noise Cancelling Headphones | SoundMax Store",
  description: "Industry-leading Active Noise Cancellation | Hi-Res Audio Certified | 40-Hour Battery | Multipoint Bluetooth 5.3. Shop the SoundMax Pro X1 with free delivery.",
  keywords: ["SoundMax", "Pro X1", "headphones", "noise cancelling", "wireless", "bluetooth", "audio"],
  authors: [{ name: "SoundMax Store" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "SoundMax Pro X1 — Premium Wireless Noise Cancelling Headphones",
    description: "40H battery, Adaptive ANC, Hi-Res Audio. Free delivery on SoundMax Store.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SoundMax Pro X1 — Premium Wireless Headphones",
    description: "Industry-leading ANC | Hi-Res Audio | 40H Battery",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-[#0F1111]`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
