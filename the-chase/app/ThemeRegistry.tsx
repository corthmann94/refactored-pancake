'use client';

import { ReactNode } from 'react';
import applicationTheme from '@/theme/applicationTheme';
import { ThemeProvider } from '@mui/system';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v13-appRouter';

export default function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={applicationTheme}>{children}</ThemeProvider>
    </AppRouterCacheProvider>
  );
}
