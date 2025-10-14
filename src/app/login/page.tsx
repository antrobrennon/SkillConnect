import { Suspense } from 'react';
import AuthForm from '@/components/auth/auth-form';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

function LoginPageContent() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md mx-auto shadow-2xl rounded-xl">
            <CardHeader className="text-center">
                <CardTitle className="text-3xl font-headline">Welcome Back</CardTitle>
                <CardDescription>Sign in or create an account to continue</CardDescription>
            </CardHeader>
            <AuthForm />
        </Card>
    </main>
  );
}

function LoadingFallback() {
    return (
        <div className="flex min-h-screen items-center justify-center p-4 bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <LoginPageContent />
        </Suspense>
    )
}
