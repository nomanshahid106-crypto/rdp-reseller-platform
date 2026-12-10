import './globals.css';
import { Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = { title: 'RDP Reseller Platform', description: 'Buy RDP packages securely' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Session-cookie presence only (no DB read) so the public chrome can hide
  // itself immediately on pages that render inside the dashboard shell.
  const initialAuthed = !!(await cookies()).get('session')?.value;
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Header initialAuthed={initialAuthed} />
        <main className="min-h-screen">{children}</main>
        <Footer initialAuthed={initialAuthed} />
      </body>
    </html>
  );
}
