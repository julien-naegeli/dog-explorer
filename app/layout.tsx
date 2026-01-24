import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Outfit, DM_Sans, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import "flag-icons/css/flag-icons.min.css";
import { SearchTrigger } from "@/components/breed/search";

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Dogbase",
  description: "Fast, read-only dog breeds explorer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${sourceSerif.variable} antialiased font-body`}>
        <header className="border-b">
          <div className="container mx-auto flex items-center justify-between px-6 py-4 gap-4 text-lg">
            <Link href="/" className="flex items-center gap-2 font-semibold shrink-0">
              <Image src="/icons/border-collie.png" alt="Dogbase" width={30} height={30} />
              <span>Dogbase</span>
            </Link>
            <div className="flex-1 max-w-sm mx-4">
              <SearchTrigger />
            </div>
            <nav className="text-sm shrink-0">
              <Link href="/admin" className="text-muted-foreground hover:text-foreground">Admin</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
