'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/layout/AuthContext';
import { LoadingState } from '@/components/ui/StateMessage';

export default function HomePage() {
  const { isAuthenticated, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;
    router.replace(isAuthenticated ? '/dashboard' : '/login');
  }, [isReady, isAuthenticated, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f6f9] p-6">
      <div className="w-full max-w-md">
        <LoadingState message="Redirecting to Aurelia Estates Portal..." />
      </div>
    </div>
  );
}
