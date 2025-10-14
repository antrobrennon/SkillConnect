'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { ArrowRight, Briefcase, User, Loader2 } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function RoleSelectionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleFromUrl = searchParams.get('role');

  useEffect(() => {
    if (!loading && user) {
      if (roleFromUrl) {
        // If user wants to switch roles, sign them out first.
        signOut(auth).then(() => {
            router.push(`/login?role=${roleFromUrl}`);
        });
        return;
      }

      if (user.is_learner) {
        router.replace('/learner/dashboard');
      } else {
        router.replace('/recruiter/dashboard');
      }
    }
  }, [user, loading, router, roleFromUrl]);

  if (loading || (!loading && user && !roleFromUrl)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your experience...</p>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 animate-in fade-in duration-500">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl md:text-6xl font-bold text-primary tracking-tighter">
          SkillConnect Pro
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Bridging learners and recruiters seamlessly.
        </p>
      </div>

      <div className="w-full max-w-4xl mx-auto">
        <h2 className="text-center text-3xl font-headline font-semibold mb-8">
          Join as a...
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <RoleCard
            role="Learner"
            description="Showcase your skills, find jobs, and get recruited."
            icon={<User className="w-12 h-12 text-primary" />}
            href="/login?role=learner"
          />
          <RoleCard
            role="Recruiter"
            description="Find the best talent, post job opportunities, and build your team."
            icon={<Briefcase className="w-12 h-12 text-primary" />}
            href="/login?role=recruiter"
          />
        </div>
      </div>
      <footer className="absolute bottom-4 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} SkillConnect Pro. All Rights Reserved.</p>
      </footer>
    </main>
  );
}

function RoleCard({
  role,
  description,
  icon,
  href,
}: {
  role: string;
  description: string;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <Link href={href} className="group">
      <Card className="hover:border-primary transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl h-full rounded-xl">
        <CardHeader className="flex flex-col items-center justify-center p-8 text-center">
          <div className="mb-4 h-12 w-12">{icon}</div>
          <CardTitle className="text-2xl font-bold font-headline">
            {role}
          </CardTitle>
          <CardDescription className="mt-2 text-base h-12">
            {description}
          </CardDescription>
          <div className="mt-6 flex items-center text-primary font-semibold">
            Continue{' '}
            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}
