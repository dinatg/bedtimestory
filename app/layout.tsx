import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import { FloatingClouds } from "@/components/bg/FloatingClouds";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Bedtime Stories",
  description:
    "Turn your kid's day into a magical illustrated bedtime story.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fredoka.variable} h-full`}>
      <body className="relative min-h-full overflow-x-hidden bg-cream text-cocoa">
        <FloatingClouds />
        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
