'use client';

import { useState, useEffect, useTransition } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import { createApplication, hasUserApplied } from '@/lib/firestore';
import type { Job } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Building, MapPin, Briefcase, Calendar, Loader2, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

export default function JobDetailsPage() {
  const params = useParams();
  const jobId = params.id as string;
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    if (jobId && user?.uid) {
      const fetchJobAndStatus = async () => {
        setLoading(true);
        const docRef = doc(db, 'jobs', jobId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setJob({ id: docSnap.id, ...docSnap.data() } as Job);
          const appliedStatus = await hasUserApplied(user.uid, jobId);
          setHasApplied(appliedStatus);
        } else {
          console.log('No such document!');
        }
        
        setLoading(false);
      };
      fetchJobAndStatus();
    }
  }, [jobId, user]);

  const handleApply = () => {
    if (!user || !job) return;

    startTransition(async () => {
      try {
        await createApplication({
          jobId: job.id,
          learnerId: user.uid,
          recruiterId: job.recruiterId,
        });
        setHasApplied(true);
        toast({
          title: 'Success!',
          description: `You have successfully applied for ${job.title}.`,
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Application Failed',
          description: error.message || 'An unexpected error occurred.',
        });
      }
    });
  };

  const formatDateSafe = (date: any) => {
    try {
      if (!date) return 'N/A';
      if (typeof date.toDate === 'function') {
        return format(date.toDate(), 'MMMM d, yyyy');
      }
      return format(new Date(date), 'MMMM d, yyyy');
    } catch (error) {
      return 'Invalid Date';
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <Card>
          <CardHeader>
            <CardTitle>Job Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Sorry, we couldn't find a job with that ID.
            </p>
            <Button asChild>
              <Link href="/learner/jobs">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Jobs
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/learner/jobs">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to all jobs
          </Link>
        </Button>
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1">
            <h1 className="text-4xl font-bold font-headline">{job.title}</h1>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
                <p className="flex items-center gap-2">
                    <Building className="h-5 w-5" /> {job.recruiterName}
                </p>
                <p className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" /> {job.location}
                </p>
                 <p className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" /> Posted on {formatDateSafe(job.createdAt)}
                </p>
            </div>
          </div>
           <Button size="lg" onClick={handleApply} disabled={isPending || hasApplied}>
            {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : hasApplied ? (
                <CheckCircle className="mr-2 h-4 w-4" />
            ) : null}
            {hasApplied ? 'Applied' : 'Apply Now'}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Job Description</CardTitle>
        </CardHeader>
        <CardContent className="prose max-w-none text-muted-foreground dark:prose-invert">
          <p>{job.fullDescription}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Required Skills & Certifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {job.requiredCourses.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-base font-normal">
                {skill}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
