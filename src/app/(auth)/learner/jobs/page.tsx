'use client';

import { useState, useEffect } from 'react';
import { getJobs } from '@/lib/firestore';
import type { Job } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Building, MapPin, Search } from 'lucide-react';
import Link from 'next/link';

export default function LearnerJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      const allJobs = await getJobs();
      setJobs(allJobs);
      setLoading(false);
    };
    fetchJobs();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Find Your Next Opportunity</h1>
        <p className="text-muted-foreground">
          Browse job postings from top recruiters that match your skills.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-10 w-full" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : jobs.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Card key={job.id} className="flex flex-col justify-between hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="font-headline text-xl">{job.title}</CardTitle>
                <CardDescription className="flex flex-col gap-2 pt-2">
                    <span className="flex items-center gap-2"><Building className="h-4 w-4" /> {job.recruiterName}</span>
                    <span className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {job.location}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3">{job.shortDescription}</p>
              </CardContent>
              <CardFooter className="flex-col items-stretch">
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.requiredCourses.slice(0, 2).map(course => (
                    <Badge key={course} variant="secondary">{course}</Badge>
                  ))}
                </div>
                <Button asChild className="w-full">
                  <Link href={`/learner/jobs/${job.id}`}>View Details</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12 col-span-full">
            <CardHeader>
                <Search className="mx-auto h-12 w-12 text-muted-foreground" />
                <CardTitle className="mt-4">No Jobs Found</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">There are currently no job postings available. Check back soon!</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
