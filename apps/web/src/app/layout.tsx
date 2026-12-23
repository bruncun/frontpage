import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@frontpage/ui/globals.css';

export const metadata: Metadata = {
  title: 'Frontpage',
  description: 'Your personalized front page for tech content.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
