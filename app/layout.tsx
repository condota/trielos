import type {Metadata} from 'next';
import { Inter, Oswald } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-oswald',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Trielos MC - Portal da Irmandade',
  description: 'Portal oficial do Moto Clube Trielos MC. Respeito, Lealdade e Irmandade.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${oswald.variable}`}>
      <body suppressHydrationWarning className="bg-neutral-950 text-neutral-100 min-h-screen antialiased font-sans flex flex-col">{children}</body>
    </html>
  );
}
