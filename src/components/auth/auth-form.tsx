'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { UserProfile } from '@/lib/types';

const formSchema = z.object({
  name: z.string().optional(),
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters.' }),
  role: z.enum(['learner', 'recruiter'], { required_error: 'You must select a role.' }),
});

type FormData = z.infer<typeof formSchema>;

export default function AuthForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { refreshUserProfile } = useAuth();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema.refine(data => !isSignUp || !!data.name, {
        message: "Name is required for sign up.",
        path: ["name"],
    })),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'learner',
    },
  });

  const handleAuthSuccess = (role: 'learner' | 'recruiter') => {
    refreshUserProfile().then(() => {
      const dashboardPath = role === 'learner' ? '/learner/dashboard' : '/recruiter/dashboard';
      router.replace(dashboardPath);
      toast({ title: 'Success', description: 'Welcome!' });
    });
  };

  const onSubmit = (data: FormData) => {
    startTransition(async () => {
      try {
        if (isSignUp) {
          if (!data.name) {
             toast({ variant: 'destructive', title: 'Sign Up Failed', description: 'Name is required.'});
             return;
          }
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            data.email,
            data.password
          );
          await updateProfile(userCredential.user, { displayName: data.name });

          const profileData: Omit<UserProfile, 'uid'> = {
            email: data.email,
            name: data.name,
            is_learner: data.role === 'learner',
            photoURL: userCredential.user.photoURL,
          };

          if (data.role === 'learner') {
            profileData.jobSearchActive = true;
            profileData.certificate_ids = [];
          }

          await createUserProfile(userCredential.user.uid, profileData);
        } else {
          await signInWithEmailAndPassword(auth, data.email, data.password);
        }
        handleAuthSuccess(data.role);
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Authentication Failed',
          description: error.message || 'An unexpected error occurred.',
        });
      }
    });
  };

  const handleGoogleSignIn = (role: 'learner' | 'recruiter') => {
    startTransition(async () => {
      const provider = new GoogleAuthProvider();
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        const existingProfile = await getUserProfile(user.uid);

        if (!existingProfile) {
            const profileData: Omit<UserProfile, 'uid'> = {
              name: user.displayName || 'New User',
              email: user.email!,
              is_learner: role === 'learner',
              photoURL: user.photoURL,
            };

            if (role === 'learner') {
              profileData.jobSearchActive = true;
              profileData.certificate_ids = [];
            }
            await createUserProfile(user.uid, profileData);
        } else if (existingProfile.is_learner !== (role === 'learner')) {
          toast({
            variant: 'destructive',
            title: 'Role Mismatch',
            description: `You are already registered as a ${existingProfile.is_learner ? 'Learner' : 'Recruiter'}. Please log in with the correct role.`,
          });
           await signOut(auth);
          return;
        }
        
        handleAuthSuccess(role);

      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Google Sign-In Failed',
          description: error.message || 'Could not sign in with Google.',
        });
      }
    });
  };
  
  const selectedRole = form.watch('role');

  return (
    <>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
              <Label>I am a...</Label>
              <Controller
                control={form.control}
                name="role"
                render={({ field }) => (
                    <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex gap-4"
                    >
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="learner" id="r-learner" />
                        <Label htmlFor="r-learner">Learner</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="recruiter" id="r-recruiter" />
                        <Label htmlFor="r-recruiter">Recruiter</Label>
                    </div>
                    </RadioGroup>
                )}
                />
          </div>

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
            {isSignUp ? 'Sign Up' : 'Sign In'}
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
          onClick={() => handleGoogleSignIn(selectedRole)}
          disabled={isPending}
        >
          {isPending ? (<Loader2 className="mr-2 h-4 w-4 animate-spin" />) : (
            <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.58 3.03-5.61 3.03-4.5 0-8.15-3.65-8.15-8.15s3.65-8.15 8.15-8.15c2.58 0 4.13 1.02 5.08 1.95l2.6-2.6C17.43 1.74 15.14 0 12.48 0 5.88 0 0 5.88 0 12.48s5.88 12.48 12.48 12.48c6.94 0 12.06-4.74 12.06-12.06 0-.85-.08-1.63-.21-2.4z"></path></svg>
          )}
          Google
        </Button>

      </CardContent>
      <CardFooter className="flex justify-center text-sm">
        <p>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <Button
            variant="link"
            className="pl-2"
            onClick={() => {
                setIsSignUp(!isSignUp);
                form.clearErrors();
            }}
            disabled={isPending}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </Button>
        </p>
      </CardFooter>
    </>
  );
}
