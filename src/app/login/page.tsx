'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AuthForm from '@/components/auth/auth-form';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

function LoginPageContent() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role');

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md mx-auto shadow-2xl rounded-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline">Welcome</CardTitle>
          <CardDescription>
            Sign in or create an account to continue as a{' '}
            <span className="font-bold text-primary">
              {role === 'recruiter' ? 'Recruiter' : 'Learner'}
            </span>
            .
          </CardDescription>
        </CardHeader>
        <AuthForm role={role === 'recruiter' ? 'recruiter' : 'learner'} />
      </Card>
    </main>
  );
}

function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <LoginPageContent />
    </Suspense>
  );
}
