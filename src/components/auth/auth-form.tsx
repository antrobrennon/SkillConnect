'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { createUserProfile, getUserProfile } from '@/lib/firestore';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
});

const signupSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
});

interface AuthFormProps {
  role: 'learner' | 'recruiter';
}

export default function AuthForm({ role }: AuthFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { refreshUserProfile } = useAuth();
  const isLearner = role === 'learner';

  const [isSignUp, setIsSignUp] = useState(false);
  const [isPending, startTransition] = useTransition();

  const formSchema = isSignUp ? signupSchema : loginSchema;
  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: isSignUp
      ? { name: '', email: '', password: '' }
      : { email: '', password: '' },
  });

  const handleAuthSuccess = async () => {
    await refreshUserProfile();
    router.replace(isLearner ? '/learner/dashboard' : '/recruiter/dashboard');
    toast({ title: 'Success', description: `Welcome!` });
  };

  const onSubmit = (data: FormData) => {
    startTransition(async () => {
      try {
        if (isSignUp) {
          const { name, email, password } = data as z.infer<typeof signupSchema>;
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );
          await updateProfile(userCredential.user, { displayName: name });
          await createUserProfile(userCredential.user.uid, {
            email,
            name,
            is_learner: isLearner,
            photoURL: userCredential.user.photoURL,
            jobSearchActive: isLearner ? true : false,
            certificate_ids: [],
          });
        } else {
          const { email, password } = data as z.infer<typeof loginSchema>;
          await signInWithEmailAndPassword(auth, email, password);
        }
        await handleAuthSuccess();
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Authentication Failed',
          description: error.message || 'An unexpected error occurred.',
        });
      }
    });
  };

  const handleGoogleSignIn = () => {
    startTransition(async () => {
      const provider = new GoogleAuthProvider();
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        const existingProfile = await getUserProfile(user.uid);

        if (!existingProfile) {
            await createUserProfile(user.uid, {
              name: user.displayName || 'New User',
              email: user.email!,
              is_learner: isLearner,
              photoURL: user.photoURL,
              jobSearchActive: isLearner ? true : false,
              certificate_ids: [],
            });
        } else if (existingProfile.is_learner !== isLearner) {
          toast({
            variant: 'destructive',
            title: 'Role Mismatch',
            description: `You are already registered as a ${existingProfile.is_learner ? 'Learner' : 'Recruiter'}. Please log in with the correct role.`,
          });
          await signOut(auth); // THIS IS THE CRITICAL FIX
          router.replace('/'); // Redirect to homepage after signing out
          return;
        }
        
        await handleAuthSuccess();

      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Google Sign-In Failed',
          description: error.message || 'Could not sign in with Google.',
        });
      }
    });
  };

  return (
    <>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {isSignUp && (
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                {...form.register('name')}
                disabled={isPending}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              {...form.register('email')}
              disabled={isPending}
            />
            {form.formState.errors.email && (
              <p className="text-xs text-destructive">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              {...form.register('password')}
              disabled={isPending}
            />
            {form.formState.errors.password && (
              <p className="text-xs text-destructive">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSignUp ? 'Create Account' : 'Sign In'}
          </Button>
        </form>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full"
          onClick={handleGoogleSignIn}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4">
              <path
                fill="currentColor"
                d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.62-4.55 1.62-3.87 0-7-3.13-7-7s3.13-7 7-7c2.25 0 3.67.87 4.5 1.62l2.35-2.35C17.4.9 15.2.0 12.48.0 5.6.0.0 5.6.0 12.48s5.6 12.48 12.48 12.48c6.66 0 11.44-4.43 11.44-11.82 0-.77-.07-1.42-.2-2.04h-11.22z"
              ></path>
            </svg>
          )}
          Google
        </Button>
      </CardContent>
      <CardFooter className="flex justify-center">
        <Button
          variant="link"
          onClick={() => setIsSignUp(!isSignUp)}
          disabled={isPending}
        >
          {isSignUp
            ? 'Already have an account? Sign In'
            : "Don't have an account? Sign Up"}
        </Button>
      </CardFooter>
    </>
  );
}
