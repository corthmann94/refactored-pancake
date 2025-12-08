'use client';

import { ReactNode } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { hideNotification } from '@/redux/notification';

export const Notifications = ({ children }: { children: ReactNode }) => {
  const notification = useAppSelector((state) => state.notification);
  const dispatch = useAppDispatch();

  return (
    <>
      <Snackbar
        open={notification.open}
        autoHideDuration={5000}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        onClose={() => dispatch(hideNotification())}
        slotProps={{ content: { sx: { flexWrap: 'nowrap' } } }}
      >
        <Alert severity={notification.severity} onClose={() => dispatch(hideNotification())}>
          {notification.message}
        </Alert>
      </Snackbar>
      {children}
    </>
  );
};
