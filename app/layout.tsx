import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import ConvexClientProvider from "./ConvexClientProvider";
import ThemeAndCurrencyProvider from "@/components/ThemeAndCurrencyProvider";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Budget Planner",
  description: "Manual-entry personal budgeting application",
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
      <body className="flex h-screen bg-[#f4f7fe] overflow-hidden text-slate-900 font-sans min-h-full">
        <ConvexClientProvider>
          <ThemeAndCurrencyProvider>
            <Sidebar />
            <div className="flex-1 flex flex-col h-screen overflow-y-auto">
               <Header />
               {children}
            </div>
          </ThemeAndCurrencyProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
