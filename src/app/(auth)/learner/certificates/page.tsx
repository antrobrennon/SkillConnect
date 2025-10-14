'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getLearnerCertificates } from '@/lib/firestore';
import type { OutsideCertificate } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { GraduationCap, Building, Calendar, Hash } from 'lucide-react';

export default function CertificatesPage() {
  const { user, loading: authLoading } = useAuth();
  const [certificates, setCertificates] = useState<OutsideCertificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      const fetchCerts = async () => {
        setLoading(true);
        const certs = await getLearnerCertificates(user.uid);
        setCertificates(certs);
        setLoading(false);
      };
      fetchCerts();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const formatDateSafe = (date: any) => {
    try {
      if (!date) return 'N/A';
      // Firestore Timestamps have a toDate() method
      if (typeof date.toDate === 'function') {
        return format(date.toDate(), 'MMMM d, yyyy');
      }
      // Handle string dates
      return format(new Date(date), 'MMMM d, yyyy');
    } catch (error) {
      return 'Invalid Date';
    }
  };


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Certificates</h1>
        <p className="text-muted-foreground">
          A collection of your verified skills and achievements.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </CardContent>
              <CardFooter><Skeleton className="h-10 w-24" /></CardFooter>
            </Card>
          ))}
        </div>
      ) : certificates.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert) => (
            <Card key={cert.certificate_id} className="flex flex-col justify-between hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <Badge variant="secondary" className="w-fit mb-2">{cert.level !== undefined ? `NSQF Level ${cert.level}` : 'Standard'}</Badge>
                <CardTitle className="font-headline text-xl leading-tight">{cert.course_title}</CardTitle>
                <CardDescription className="flex items-center gap-2 pt-1">
                    <Building className="h-4 w-4" /> {cert.organisation}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Issued: {formatDateSafe(cert.issue_date)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Hash className="h-4 w-4" />
                    <span>ID: {cert.certificate_id.substring(0, 12)}...</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline">View Details</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
            <CardHeader>
                <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground" />
                <CardTitle className="mt-4">No Certificates Found</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">It looks like you don't have any certificates yet.</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
