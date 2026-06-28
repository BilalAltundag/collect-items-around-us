import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { Navbar } from "@/components/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Etrafımdakiler · Koleksiyonum",
  description:
    "Etrafındaki bitkileri, ağaçları, hayvanları ve aklına eseni topla, fotoğrafla ve hatırla.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-24 pt-6">
          {children}
        </main>
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              borderRadius: "14px",
              border: "1px solid var(--border)",
            },
          }}
        />
      </body>
    </html>
  );
}
