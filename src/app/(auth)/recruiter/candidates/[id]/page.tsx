
'use client';

import { useState, useEffect, useTransition } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getApplicationDetails, getLearnerCertificates, updateApplicationStatus, findOrCreateConversation } from '@/lib/firestore';
import type { HydratedApplication, OutsideCertificate, Application } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Briefcase, Mail, Phone, Loader2, GraduationCap, Check, X, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';


export default function CandidateProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const applicationId = params.id as string;
  const [application, setApplication] = useState<HydratedApplication | null>(null);
  const [certificates, setCertificates] = useState<OutsideCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [isMessaging, startMessagingTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    if (applicationId) {
      const fetchDetails = async () => {
        setLoading(true);
        const appDetails = await getApplicationDetails(applicationId);
        setApplication(appDetails);
        if (appDetails) {
          const certs = await getLearnerCertificates(appDetails.learner.uid);
          setCertificates(certs);
        }
        setLoading(false);
      };
      fetchDetails();
    }
  }, [applicationId]);
  
  const handleStatusUpdate = (newStatus: Application['status']) => {
    startTransition(async () => {
      try {
        await updateApplicationStatus(applicationId, newStatus);
        setApplication(prev => prev ? { ...prev, status: newStatus } : null);
        toast({
          title: "Status Updated",
          description: `Candidate status changed to ${newStatus}.`
        });
      } catch (error: any) {
         toast({
          variant: "destructive",
          title: "Update Failed",
          description: error.message || "Could not update candidate status."
        });
      }
    });
  };

  const handleContact = () => {
    if (!currentUser || !application) return;

    startMessagingTransition(async () => {
      try {
        const conversationId = await findOrCreateConversation(currentUser.uid, application.learnerId);
        router.push(`/recruiter/messages/${conversationId}`);
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Failed to start conversation",
          description: error.message || "Could not initiate messaging session.",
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

  if (!application) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Card>
                <CardHeader>
                    <CardTitle>Candidate Not Found</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-4">Sorry, we couldn't find an application with that ID.</p>
                    <Button asChild>
                        <Link href="/recruiter/candidates">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Candidates
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
  }
  
  const { learner, job, status } = application;
  const isActionable = status === 'applied' || status === 'viewed' || status === 'contacted';

  return (
    <div className="space-y-8">
        <div>
            <Button variant="ghost" asChild className="mb-4">
                <Link href="/recruiter/candidates">
                    <ArrowLeft className="mr-2 h-4 w-4"/>
                    Back to all candidates
                </Link>
            </Button>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-6">
                    <Avatar className="h-24 w-24 border-4 border-background shadow-md">
                        <AvatarImage src={learner.photoURL ?? undefined} alt={learner.name} />
                        <AvatarFallback className="text-3xl">{learner.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <h1 className="text-4xl font-bold font-headline">{learner.name}</h1>
                        <p className="text-lg text-muted-foreground flex items-center gap-2 mt-1">
                            <Briefcase className="h-5 w-5" /> Applying for {job.title}
                        </p>
                        <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                            <Button variant="link" className="p-0 h-auto" asChild>
                                <a href={`mailto:${learner.email}`} className="flex items-center gap-2"><Mail className="h-4 w-4" /> {learner.email}</a>
                            </Button>
                            <Button variant="link" className="p-0 h-auto" onClick={handleContact} disabled={isMessaging}>
                                {isMessaging ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                                ) : (
                                    <MessageSquare className="h-4 w-4" />
                                )}
                                Message
                            </Button>
                        </div>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    {isActionable && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => handleStatusUpdate('declined')} disabled={isPending}>
                          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <X className="mr-2 h-4 w-4"/>}
                          Decline
                        </Button>
                        <Button size="sm" onClick={() => handleStatusUpdate('accepted')} disabled={isPending}>
                          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Check className="mr-2 h-4 w-4"/>}
                          Accept
                        </Button>
                      </>
                    )}
                    <Badge variant={status === 'accepted' ? 'default' : status === 'declined' ? 'destructive' : 'secondary'} className="text-sm py-1 px-3 capitalize">{status}</Badge>
                 </div>
            </div>
        </div>
        
         <Card>
            <CardHeader>
                <CardTitle>Skills & Certifications</CardTitle>
            </CardHeader>
            <CardContent>
                {certificates.length > 0 ? (
                    <div className="space-y-4">
                        {certificates.map(cert => (
                            <div key={cert.id} className="p-3 rounded-md border bg-muted/50">
                                <p className="font-semibold">{cert.course_title}</p>
                                <p className="text-sm text-muted-foreground">Issued by {cert.organisation}</p>
                                <p className="text-xs text-muted-foreground mt-1">Issued on {formatDateSafe(cert.issue_date)}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">This learner has not listed any certificates.</p>
                )}
            </CardContent>
        </Card>

    </div>
  );
}
