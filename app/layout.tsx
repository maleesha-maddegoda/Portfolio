import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Preloader from "@/components/Preloader";
import PointerLight from "@/components/PointerLight";
import ScrollRestoration from "@/components/ScrollRestoration";
import { personalInfo } from "@/data/portfolio";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "optional",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "optional",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "optional",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://maleesha-maddegoda.vercel.app"),
  title: `${personalInfo.name} | AI & ML Engineer | Full-Stack Portfolio`,
  description:
    "Portfolio of Maleesha Maddegoda — Artificial Intelligence & Data Science undergraduate at SLIIT, architecting intelligent neural pipelines and robust full-stack applications.",
  keywords: ["AI Engineer", "Machine Learning", "Computer Vision", "PyTorch", "Full Stack", "SLIIT", "Maleesha Maddegoda"],
  authors: [{ name: "Maleesha Maddegoda" }],
  openGraph: {
    title: "Maleesha Maddegoda | AI & ML Portfolio",
    description: "Artificial Intelligence undergraduate at SLIIT architecting intelligent systems and full-stack software.",
    type: "website",
    url: "https://maleesha-maddegoda.vercel.app",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans antialiased transition-colors duration-300"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10000] focus:px-4 focus:py-2 focus:bg-[#B7FF45] focus:text-[#050806] focus:font-mono focus:text-xs focus:font-bold focus:uppercase"
        >
          Skip to main content
        </a>
        <ScrollRestoration />
        <Preloader />
        <PointerLight />
        {children}
      </body>
    </html>
  );
}
