'use client';

import { useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Briefcase, Users, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { placeholderImages } from '@/lib/placeholder-images';

// Mock data
const stats = {
  jobsPosted: 12,
  newApplicants: 5,
};

const recentApplicants = [
  { id: 1, name: "Alice Johnson", job: "Frontend Developer", avatarId: "user-avatar-1" },
  { id: 2, name: "Bob Williams", job: "Cloud Engineer", avatarId: "user-avatar-2" },
  { id: 3, name: "Charlie Brown", job: "Frontend Developer", avatarId: "user-avatar-1" },
];

export default function RecruiterDashboard() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="space-y-8">
       <div>
          <h1 className="text-3xl font-bold font-headline">Welcome, {user.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Manage your recruitment pipeline efficiently.</p>
        </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jobs Posted</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.jobsPosted}</div>
            <p className="text-xs text-muted-foreground">Total active job postings</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Applicants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{stats.newApplicants}</div>
            <p className="text-xs text-muted-foreground">in the last 7 days</p>
          </CardContent>
        </Card>
        <Card className="bg-primary text-primary-foreground border-none flex flex-col justify-center items-center hover:bg-primary/90 transition-colors">
            <CardContent className="p-6 text-center">
                <Link href="/recruiter/jobs/new">
                    <PlusCircle className="h-10 w-10 mx-auto mb-2" />
                    <h3 className="font-bold font-headline text-xl">Post a New Job</h3>
                    <p className="text-sm text-primary-foreground/80">Find your next great hire.</p>
                </Link>
            </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold font-headline mb-4">Recent Applicants</h2>
        <Card>
          <CardContent className="p-0">
            <div className="space-y-4">
                {recentApplicants.map((applicant) => (
                    <div key={applicant.id} className="flex items-center justify-between p-4 border-b last:border-none">
                        <div className="flex items-center gap-4">
                            <Avatar>
                                <AvatarImage src={placeholderImages.find(p => p.id === applicant.avatarId)?.imageUrl} alt={applicant.name} />
                                <AvatarFallback>{applicant.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{applicant.name}</p>
                                <p className="text-sm text-muted-foreground">Applied for <span className="font-medium text-foreground">{applicant.job}</span></p>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/recruiter/candidates/${applicant.id}`}>View Profile</Link>
                        </Button>
                    </div>
                ))}
            </div>
             <div className="p-4 text-center">
                <Button variant="ghost" asChild>
                    <Link href="/recruiter/candidates">
                        View All Candidates <ArrowRight className="ml-2 h-4 w-4"/>
                    </Link>
                </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
