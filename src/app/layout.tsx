import type { Metadata } from "next";
import Script from "next/script";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Saksham Arya · Full-stack developer",
  description:
    "Saksham Arya builds AI-powered web apps and payment systems. Founding engineer at Satsearn.app, B.Tech CSE student.",
};

// Hides the page before first paint while the entrance is about to play,
// so the content never flashes. Skipped for reduced motion.
// A timeout shows the page if the entrance never starts.
const pending = `try{var m=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!m){var d=document.documentElement;d.classList.add('entrance-pending');setTimeout(function(){d.classList.remove('entrance-pending')},5000)}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <body>
        {children}
        <Script id="entrance-pending" strategy="beforeInteractive">
          {pending}
        </Script>
      </body>
    </html>
  );
}
