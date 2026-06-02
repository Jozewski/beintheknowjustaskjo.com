import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets:  ['latin'],
  variable: '--font-inter',
  display:  'swap',
});

export const metadata: Metadata = {
  title:       'Be In The Know — Just Ask JO',
  description: 'Plain-English legal rights education for justice-impacted individuals. Know your federal and state rights. Just Ask JO.',
  keywords:    'legal rights, reentry, parole, probation, expungement, voting rights, housing rights, employment rights',
  authors:     [{ name: 'Joanne Liszewski' }],
  openGraph: {
    title:       'Be In The Know — Just Ask JO',
    description: 'Know Your Rights. Protect Your Future.',
    url:         'https://beintheknowjustaskjo.com',
    siteName:    'Be In The Know — Just Ask JO',
    type:        'website',
  },
  robots: {
    index:  true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
