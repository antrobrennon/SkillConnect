'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import LearnerSidebar from '@/components/layout/learner-sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { Loader2 } from 'lucide-react';
import AppHeader from '@/components/layout/app-header';

export default function LearnerLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/');
      } else if (!user.is_learner) {
        router.replace('/recruiter/dashboard');
      }
    }
  }, [user, loading, router]);

  if (loading || !user || !user.is_learner) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <LearnerSidebar />
      <SidebarInset>
        <AppHeader />
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </>
  );
}
