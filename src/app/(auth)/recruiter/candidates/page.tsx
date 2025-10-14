
'use client';

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getApplicationsForRecruiter, findOrCreateConversation } from '@/lib/firestore';
import type { HydratedApplication } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MoreHorizontal, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function CandidatesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [applications, setApplications] = useState<HydratedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMessaging, startMessagingTransition] = useTransition();

  useEffect(() => {
    if (user?.uid) {
      const fetchApplications = async () => {
        setLoading(true);
        const apps = await getApplicationsForRecruiter(user.uid);
        setApplications(apps.sort((a, b) => (b.appliedAt as any).toDate() - (a.appliedAt as any).toDate()));
        setLoading(false);
      };
      fetchApplications();
    }
  }, [user]);
  
  const handleContact = (learnerId: string) => {
    if (!user) return;
    startMessagingTransition(async () => {
        try {
            const conversationId = await findOrCreateConversation(user.uid, learnerId);
            router.push(`/recruiter/messages/${conversationId}`);
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error starting conversation',
                description: error.message || 'Could not create or find a conversation.',
            });
        }
    });
  }

  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800 border-green-200';
      case 'declined': return 'bg-red-100 text-red-800 border-red-200';
      case 'applied': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'viewed':
      case 'contacted':
        return 'bg-secondary text-secondary-foreground border-border';
      default:
        return 'bg-background text-foreground border-border';
    }
  };


  return (
    <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold font-headline">Candidates</h1>
            <p className="text-muted-foreground">Review and manage applicants for your job postings.</p>
        </div>

        <Card>
            <CardContent className="p-0">
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Candidate</TableHead>
                            <TableHead>Applying For</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date Applied</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                             <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                                </TableCell>
                            </TableRow>
                        ) : applications.length > 0 ? applications.map(app => (
                            <TableRow key={app.id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={app.learner.photoURL ?? undefined} alt={app.learner.name} />
                                            <AvatarFallback>{app.learner.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span>{app.learner.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{app.job.title}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={cn("capitalize", getStatusClasses(app.status))}>
                                        {app.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{(app.appliedAt as any).toDate().toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem asChild>
                                                <Link href={`/recruiter/candidates/${app.id}`}>View Profile</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleContact(app.learnerId)} disabled={isMessaging}>
                                                {isMessaging ? 'Starting...' : 'Contact'}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>Archive</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        )) : (
                             <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No candidates found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  )
}
