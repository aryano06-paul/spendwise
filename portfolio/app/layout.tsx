import type { Metadata, Viewport } from "next";
import { Imbue, Martian_Mono, Pinyon_Script } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const display = Imbue({ subsets: ["latin"], axes: ["opsz"], variable: "--f-display" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--f-script" });
const mono = Martian_Mono({ subsets: ["latin"], variable: "--f-mono" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title: site.title, description: site.description, siteName: site.name },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = { themeColor: "#3A3D39" };

/* Decides before first paint whether the loader shows, so it never flashes. */
const boot = `try{var d=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("ap-loaded")){d.dataset.loader="on"}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${script.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <noscript>
          <style>{`.loader{display:none!important}.ink-fallback{display:block!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
