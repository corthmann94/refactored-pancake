'use client';

import { Box, Typography } from '@mui/material';
import Stack from '@mui/material/Stack';
import { useRouter } from 'next/navigation';

export const ChaseLogo = () => {
  const router = useRouter();

  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
      <Stack
        direction={'row'}
        spacing={0.25}
        sx={{ alignItems: 'center', cursor: 'pointer' }}
        onClick={() => router.push('/')}
      >
        <svg width="60" height="30">
          <line x1="20" y1="5" x2="60" y2="5" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="10" y1="15" x2="60" y2="15" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="0" y1="25" x2="60" y2="25" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
        <Typography style={{ fontStyle: 'italic', fontSize: 30 }}>The Chase</Typography>
      </Stack>
    </Box>
  );
};
