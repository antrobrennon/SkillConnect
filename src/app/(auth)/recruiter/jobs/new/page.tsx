'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { addJob } from '@/lib/firestore';
import { generateShortJobDescription } from '@/ai/flows/generate-short-job-descriptions';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';

const jobSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  location: z.string().min(2, "Location is required."),
  fullDescription: z.string().min(50, "Description must be at least 50 characters."),
  requiredCourses: z.array(z.object({ value: z.string().min(2, "Course name is required.") })).min(1, "At least one required course is needed."),
});

type JobFormData = z.infer<typeof jobSchema>;

export default function NewJobPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "",
      location: "",
      fullDescription: "",
      requiredCourses: [{ value: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "requiredCourses",
  });

  const onSubmit = (data: JobFormData) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to post a job.' });
      return;
    }

    startTransition(async () => {
      try {
        toast({ title: 'Generating summary...', description: 'Our AI is crafting a short description for your job post.' });

        const { shortDescription } = await generateShortJobDescription({
          jobTitle: data.title,
          companyName: user.name, // Assuming recruiter's name is the company name
          location: data.location,
          description: data.fullDescription,
        });

        const jobData = {
          recruiterId: user.uid,
          recruiterName: user.name,
          recruiterEmail: user.email,
          title: data.title,
          location: data.location,
          fullDescription: data.fullDescription,
          shortDescription: shortDescription,
          requiredCourses: data.requiredCourses.map(c => c.value),
        };

        await addJob(jobData);

        toast({ title: 'Success!', description: 'Your job has been posted.' });
        router.push('/recruiter/jobs');

      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Failed to post job',
          description: error.message || 'An unexpected error occurred.',
        });
      }
    });
  };

  return (
    <div>
        <h1 className="text-3xl font-bold font-headline">Post a New Job</h1>
        <p className="text-muted-foreground">Fill in the details below to find your next ideal candidate.</p>
        
        <Card className="mt-8">
            <CardContent className="p-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Job Title</FormLabel>
                                    <FormControl><Input placeholder="e.g., Senior Frontend Developer" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Location</FormLabel>
                                    <FormControl><Input placeholder="e.g., San Francisco, CA or Remote" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="fullDescription"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Job Description</FormLabel>
                                    <FormControl><Textarea placeholder="Describe the role, responsibilities, qualifications, and benefits..." {...field} rows={8} /></FormControl>
                                    <FormDescription>This will be used by our AI to generate a short, catchy summary.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div>
                            <FormLabel>Required Courses/Certifications</FormLabel>
                             <FormDescription>List the specific courses or skills that are essential for this role.</FormDescription>
                            {fields.map((field, index) => (
                                <FormField
                                    control={form.control}
                                    key={field.id}
                                    name={`requiredCourses.${index}.value`}
                                    render={({ field }) => (
                                        <FormItem className="flex items-center gap-2 mt-2">
                                            <FormControl><Input placeholder="e.g., Advanced React" {...field} /></FormControl>
                                            {fields.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                                        </FormItem>
                                    )}
                                />
                            ))}
                             <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ value: "" })}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add Course
                            </Button>
                        </div>
                        
                        <Button type="submit" disabled={isPending}>
                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Post Job
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}
