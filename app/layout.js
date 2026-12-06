import localFont from 'next/font/local';
import SiteFrame from '../components/SiteFrame';
import Footer from '../components/Footer';
import { academySchema, pageMetadata, siteOrigin } from '../lib/seo';
import './globals.css';
import './content.css';

const inter = localFont({ src: '../public/fonts/inter-latin.woff2', weight: '400 700', style: 'normal', display: 'swap', variable: '--font-inter' });
const manrope = localFont({ src: '../public/fonts/manrope-latin.woff2', weight: '600 800', style: 'normal', display: 'swap', variable: '--font-manrope' });

const origin = siteOrigin();
export const metadata = {
  ...pageMetadata('home'),
  ...(origin ? { metadataBase: new URL(origin) } : {}),
  icons: { icon: { url: '/icon.svg?v=academy-logo', type: 'image/svg+xml', sizes: 'any' } },
};
export const viewport = { themeColor: '#123B3A' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(academySchema()).replace(/</g, '\\u003c') }} />
        <SiteFrame footer={<Footer />}>{children}</SiteFrame>
      </body>
    </html>
  );
}
