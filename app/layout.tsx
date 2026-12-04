import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppShell } from '../src/components/AppShell';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Al Madina Boucherie — Boucherie Artisanale Haut de Gamme',
  description:
    "L'excellence de la viande, le goût de l'exception. Découvrez la sélection bouchère Al Madina : bœuf, veau, agneau, volaille, viandes marinées et commande en ligne.",
  openGraph: {
    title: 'Al Madina Boucherie — Boucherie Artisanale Haut de Gamme',
    description:
      "L'excellence de la viande, le goût de l'exception. Commandez vos découpes artisanales en ligne ou via WhatsApp.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Al Madina Boucherie',
    description: "L'excellence de la viande, le goût de l'exception.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body suppressHydrationWarning>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
