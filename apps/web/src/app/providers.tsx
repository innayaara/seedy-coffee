import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import ErrorBoundary from '@/components/feedback/ErrorBoundary';
import ToastContainer from '@/components/ui/ToastContainer';
import { queryClient } from './queryClient';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        {children}
        <ToastContainer />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
