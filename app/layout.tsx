import type {Metadata} from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Lenden - Smart Money Manager',
  description: 'Track expenses effortlessly with AI receipt scanning.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="font-sans antialiased text-slate-900" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
