'use client';

import { AuthProvider } from '@/components/providers/auth-provider';
import { AppProvider } from '@/components/providers/app-provider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AppProvider>{children}</AppProvider>
    </AuthProvider>
  );
}
