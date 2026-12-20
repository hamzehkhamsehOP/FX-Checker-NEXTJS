import { JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Providers from './providers';

const font = JetBrains_Mono({ subsets: ['latin'], variable: '--font-main', display: 'swap' });

export const metadata = {
  title: 'FX Checker',
  description: 'Convert currencies and track exchange-rate history with end-of-day reference rates.',
};

export const viewport = {
  themeColor: '#0d0d0d',
  colorScheme: 'dark',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <Providers>{children}</Providers>
        <div id="modal-root" />
      </body>
    </html>
  );
}
