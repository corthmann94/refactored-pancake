import { AppBar, Container } from '@mui/material';
import { ReactNode } from 'react';
import { ChaseLogo } from '@/components/ChaseLogo';

export default function LobbyLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <>
      <AppBar position="static" sx={{ px: 4, py: 2 }}>
        <ChaseLogo />
      </AppBar>
      <Container>{children}</Container>
    </>
  );
}
