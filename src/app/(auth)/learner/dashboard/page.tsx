'use client';

import { useTransition } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Lightbulb, CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { placeholderImages } from '@/lib/placeholder-images';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { updateJobSearchStatus } from '@/lib/firestore';


// Mock data, to be replaced with actual data fetching
const suggestedJobs = [
  { id: 1, title: "Frontend Developer", company: "Innovate Inc.", match: "React Course", imageId: "company-logo-1" },
  { id: 2, title: "Cloud Engineer", company: "Data Solutions", match: "AWS Certification", imageId: "company-logo-2" },
  { id: 3, title: "UX/UI Designer", company: "Creative Minds", match: "Design Principles", imageId: "company-logo-3" },
];

export default function LearnerDashboard() {
  const { user, refreshUserProfile } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  if (!user) return null;
  
  const handleStatusChange = (newStatus: boolean) => {
    startTransition(async () => {
      try {
        await updateJobSearchStatus(user.uid, newStatus);
        await refreshUserProfile();
        toast({
          title: "Status Updated",
          description: `Your job search status is now ${newStatus ? 'Active' : 'Inactive'}.`
        });
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Update Failed",
          description: error.message || "Could not update your job search status."
        });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Here's your career snapshot. Keep up the great work!</p>
        </div>
        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="job-search-status"
              checked={user.jobSearchActive}
              onCheckedChange={handleStatusChange}
              disabled={isPending}
              aria-readonly={isPending}
            />
            <Label htmlFor="job-search-status" className="flex flex-col">
              <span>Job Search</span>
              {isPending ? (
                 <span className="flex items-center text-xs text-muted-foreground">
                    <Loader2 className="mr-1 h-3 w-3 animate-spin"/> Updating...
                 </span>
              ) : (
                <Badge 
                    variant={user.jobSearchActive ? 'default' : 'secondary'} 
                    className={`mt-1 w-fit ${user.jobSearchActive ? 'bg-accent text-accent-foreground' : ''}`}
                >
                    {user.jobSearchActive ? 'Active' : 'Inactive'}
                </Badge>
              )}
            </Label>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Lightbulb className="text-primary"/> Suggested For You</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Based on your skills and certificates, these jobs might be a great fit.
            </p>
            <Link href="/learner/jobs">
                <Button>
                    View All Jobs <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </Link>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>My Certificates</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Showcase your achievements and skills to recruiters.
            </p>
            <Link href="/learner/certificates">
                <Button variant="outline">
                    View Certificates
                </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      
      <div>
        <h2 className="text-2xl font-bold font-headline mb-4">Top Job Suggestions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {suggestedJobs.map(job => (
                <Card key={job.id} className="overflow-hidden hover:border-primary transition-colors">
                     <CardHeader>
                         <div className="flex items-center gap-4">
                            <Image
                                src={placeholderImages.find(p => p.id === job.imageId)?.imageUrl || 'https://picsum.photos/seed/placeholder/100/100'}
                                alt={`${job.company} logo`}
                                width={50}
                                height={50}
                                className="rounded-lg"
                                data-ai-hint={placeholderImages.find(p => p.id === job.imageId)?.imageHint}
                            />
                            <div>
                                <CardTitle className="font-headline">{job.title}</CardTitle>
                                <CardDescription>{job.company}</CardDescription>
                            </div>
                         </div>
                    </CardHeader>
                    <CardContent>
                        <Badge variant="outline">Matches: {job.match}</Badge>
                         <Link href={`/learner/jobs/${job.id}`} className="mt-4">
                             <Button className="w-full mt-4">View Details</Button>
                         </Link>
                    </CardContent>
                </Card>
            ))}
        </div>
      </div>

    </div>
  );
}
