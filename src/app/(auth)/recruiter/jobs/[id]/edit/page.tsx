'use client';

import { useState, useEffect, useTransition } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { updateJob, getJobs } from '@/lib/firestore';
import { generateShortJobDescription } from '@/ai/flows/generate-short-job-descriptions';
import { useToast } from '@/hooks/use-toast';
import type { Job } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Loader2, PlusCircle, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const jobSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  location: z.string().min(2, "Location is required."),
  fullDescription: z.string().min(50, "Description must be at least 50 characters."),
  requiredCourses: z.array(z.object({ value: z.string().min(2, "Course name is required.") })).min(1, "At least one required course is needed."),
});

type JobFormData = z.infer<typeof jobSchema>;

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  const form = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "",
      location: "",
      fullDescription: "",
      requiredCourses: [{ value: "" }],
    },
  });
  
  useEffect(() => {
    const fetchJob = async () => {
      if (jobId) {
        setLoading(true);
        // This is inefficient but works for now. 
        // A better approach would be a `getJobById` function.
        const allJobs = await getJobs();
        const currentJob = allJobs.find(j => j.id === jobId);
        if (currentJob) {
          setJob(currentJob);
          form.reset({
            title: currentJob.title,
            location: currentJob.location,
            fullDescription: currentJob.fullDescription,
            requiredCourses: currentJob.requiredCourses.map(value => ({ value })),
          });
        }
        setLoading(false);
      }
    };
    fetchJob();
  }, [jobId, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "requiredCourses",
  });

  const onSubmit = (data: JobFormData) => {
    if (!user || !job) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not update job.' });
      return;
    }

    startTransition(async () => {
      try {
        let shortDescription = job.shortDescription;
        
        // Regenerate short description only if the full description has changed
        if (data.fullDescription !== job.fullDescription) {
            toast({ title: 'Regenerating summary...', description: 'Our AI is updating the short description.' });
            const result = await generateShortJobDescription({
                jobTitle: data.title,
                companyName: user.name, // Assuming recruiter's name is the company name
                location: data.location,
                description: data.fullDescription,
            });
            shortDescription = result.shortDescription;
        }

        const jobData = {
          title: data.title,
          location: data.location,
          fullDescription: data.fullDescription,
          shortDescription: shortDescription,
          requiredCourses: data.requiredCourses.map(c => c.value),
        };

        await updateJob(job.id, jobData);

        toast({ title: 'Success!', description: 'Your job has been updated.' });
        router.push('/recruiter/jobs');

      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Failed to update job',
          description: error.message || 'An unexpected error occurred.',
        });
      }
    });
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!job) {
      return <div>Job not found</div>;
  }

  return (
    <div>
        <Button variant="ghost" asChild className="mb-4">
            <Link href="/recruiter/jobs">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to all jobs
            </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Edit Job Posting</h1>
        <p className="text-muted-foreground">Update the details below for your job posting.</p>
        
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
                            Update Job
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}
