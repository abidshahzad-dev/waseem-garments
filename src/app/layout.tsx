import type { Metadata, Viewport } from 'next';
import { Inter, Jost } from 'next/font/google';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo';
import './globals.css';

const jost = Jost({ subsets: ['latin'], variable: '--font-jost', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Kids clothes online in Pakistan | Boys, girls & baby`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'Waseem Garments',
    'kids clothes Pakistan',
    'boys kurta shalwar',
    'boys waistcoat set Eid',
    'boys clothes 2-12 years',
    'girls frocks online',
    'girls kurti shalwar',
    'baby clothes Pakistan',
    'kids winter jackets',
    'kids Eid collection',
    'cash on delivery kidswear',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    siteName: SITE_NAME,
    url: SITE_URL,
    title: `${SITE_NAME} — Little outfits, made to keep up`,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: 'summary_large_image', title: SITE_NAME, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'default' },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  themeColor: '#9b0100',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" className={`${jost.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
