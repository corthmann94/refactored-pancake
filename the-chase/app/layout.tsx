import type { Metadata } from 'next';
import './globals.css';
import React, { ReactNode } from 'react';
import ThemeRegistry from '@/app/ThemeRegistry';
import { Providers } from './Providers';
import { Bungee_Inline } from 'next/font/google';
import { Notifications } from './Notifications';
import { CssBaseline } from '@mui/material';

const bungeeInline = Bungee_Inline({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-geist-sans',
});

export const metadata: Metadata = {
  title: 'The Chase',
  description: 'The Chase - An interactive quiz game',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${bungeeInline.className} antialiased`}>
        <ThemeRegistry>
          <Providers>
            <Notifications>{children}</Notifications>
          </Providers>
        </ThemeRegistry>
      </body>
    </html>
  );
}
