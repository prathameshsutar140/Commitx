import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/app-providers';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'CommitX — Developer Intelligence Platform',
  description:
    'Transform GitHub activity into developer analytics, contribution streaks, Coding DNA, AI insights, achievements, and dynamic README SVG cards.',
  openGraph: {
    title: 'CommitX — Developer Intelligence Platform',
    description:
      'Your Code. Your Journey. Your Impact. Developer analytics, dynamic README SVG cards, and verifiable GitHub insights.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CommitX — Developer Intelligence Platform',
    description:
      'Your Code. Your Journey. Your Impact. Developer analytics, dynamic README SVG cards, and verifiable GitHub insights.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${jakarta.variable} ${dmSans.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-[#070B14] dark:text-slate-100"
        suppressHydrationWarning
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
