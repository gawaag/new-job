import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { Header } from "@/components/Header";
import { PageMotion } from "@/components/PageMotion";
import { SiteFooter, SitePrefsProvider } from "@/components/SitePrefs";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ui",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: {
    default: "New Job",
    template: "%s · New Job",
  },
  description: "Remplissez votre CV, voyez des offres, préparez un CV et une lettre pour candidater vous-même.",
  icons: {
    icon: "/logo.png",
  },
};

const PREFS_SCRIPT = `(function(){try{var r=document.documentElement;var t=localStorage.getItem('offrescv.siteTheme');if(t==='dark')r.setAttribute('data-theme','dark');var lang=localStorage.getItem('offrescv.siteLang');if(lang==='en')r.lang='en';var hex=t==='dark'?'#f4f4f4':'#111111';r.setAttribute('data-accent','encre');r.style.setProperty('--accent',hex);r.style.setProperty('--brand',hex);r.style.setProperty('--brand-dark',hex);r.style.setProperty('--inverse',hex);r.classList.add('js');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${interTight.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: PREFS_SCRIPT,
          }}
        />
      </head>
      <body>
        <SitePrefsProvider>
          <div className="page-grain" aria-hidden="true" />
          <Header />
          <div className="page-body">
            <main className="wrap">{children}</main>
            <SiteFooter />
          </div>
          <PageMotion />
        </SitePrefsProvider>
      </body>
    </html>
  );
}
