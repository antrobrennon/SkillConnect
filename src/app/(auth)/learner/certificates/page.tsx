'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getLearnerCertificates } from '@/lib/firestore';
import type { OutsideCertificate } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { GraduationCap, Building, Calendar, Hash, ExternalLink, User } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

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

  const groupedCertificates = useMemo(() => {
    const grouped: { [key: string]: OutsideCertificate[] } = {};
    certificates.forEach(cert => {
      const pathway = cert.pathway || 'Other Certificates';
      if (!grouped[pathway]) {
        grouped[pathway] = [];
      }
      grouped[pathway].push(cert);
    });
    return grouped;
  }, [certificates]);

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

  const getLevelColor = (level?: number) => {
    if (level === undefined) return "bg-secondary text-secondary-foreground";
    if (level >= 1 && level <= 3) return "bg-green-100 text-green-800";
    if (level >= 4 && level <= 6) return "bg-yellow-100 text-yellow-800";
    if (level >= 7) return "bg-blue-100 text-blue-800";
    return "bg-secondary text-secondary-foreground";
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
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="p-4">
                <div className="flex justify-between items-start">
                    <div className="space-y-2">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <div className="space-y-2 mt-4">
                    <Skeleton className="h-4 w-56" />
                    <Skeleton className="h-4 w-48" />
                </div>
                <div className="mt-4 border-t pt-4">
                    <Skeleton className="h-5 w-40" />
                </div>
            </Card>
          ))}
        </div>
      ) : certificates.length > 0 ? (
        <Accordion type="multiple" defaultValue={Object.keys(groupedCertificates)} className="w-full space-y-4">
           {Object.entries(groupedCertificates).map(([pathway, certs]) => (
            <AccordionItem key={pathway} value={pathway} className="border-none">
                 <AccordionTrigger className="text-xl font-semibold font-headline text-foreground hover:no-underline -mb-2">
                    {pathway}
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                     <div className="space-y-4">
                      {certs.map((cert) => (
                        <Dialog key={cert.id}>
                          <Card className="hover:shadow-lg transition-shadow duration-300">
                            <div className="p-6">
                                <div className="flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <CardTitle className="font-headline text-xl leading-tight">{cert.course_title}</CardTitle>
                                        <CardDescription className="line-clamp-1">{cert.organisation}</CardDescription>
                                    </div>
                                    {cert.level !== undefined && (
                                        <Badge className={`border-transparent ${getLevelColor(cert.level)}`}>NSQF Level {cert.level}</Badge>
                                    )}
                                </div>
                                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                                     <div className="flex items-center gap-2">
                                        <Building className="h-4 w-4 flex-shrink-0" />
                                        <span>{cert.organisation}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 flex-shrink-0" />
                                        <span>Issued: {formatDateSafe(cert.issue_date)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-muted/50 px-6 py-3 border-t">
                                <DialogTrigger asChild>
                                     <button className="flex items-center justify-between w-full text-sm font-medium text-primary hover:underline">
                                        <span>View Details</span>
                                        <ExternalLink className="h-4 w-4" />
                                    </button>
                                </DialogTrigger>
                            </div>
                          </Card>
                           <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                              <DialogTitle className="font-headline">{cert.course_title}</DialogTitle>
                              <DialogDescription>
                                Issued by {cert.organisation}.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-2 items-center gap-4">
                                 <div className="flex items-center gap-2 text-sm font-semibold">
                                   <User className="h-4 w-4"/>
                                   <span>Recipient</span>
                                 </div>
                                 <p className="text-sm text-muted-foreground text-right">{cert.full_name}</p>
                              </div>
                               <div className="grid grid-cols-2 items-center gap-4">
                                 <div className="flex items-center gap-2 text-sm font-semibold">
                                   <GraduationCap className="h-4 w-4"/>
                                   <span>Course</span>
                                 </div>
                                 <p className="text-sm text-muted-foreground text-right">{cert.course_title}</p>
                              </div>
                               <div className="grid grid-cols-2 items-center gap-4">
                                 <div className="flex items-center gap-2 text-sm font-semibold">
                                   <Building className="h-4 w-4"/>
                                   <span>Organisation</span>
                                 </div>
                                 <p className="text-sm text-muted-foreground text-right">{cert.organisation}</p>
                              </div>
                               <div className="grid grid-cols-2 items-center gap-4">
                                 <div className="flex items-center gap-2 text-sm font-semibold">
                                   <Calendar className="h-4 w-4"/>
                                   <span>Issue Date</span>
                                 </div>
                                 <p className="text-sm text-muted-foreground text-right">{formatDateSafe(cert.issue_date)}</p>
                              </div>
                              {cert.level !== undefined && (
                                 <div className="grid grid-cols-2 items-center gap-4">
                                     <div className="flex items-center gap-2 text-sm font-semibold">
                                       <span>NSQF Level</span>
                                     </div>
                                     <p className="text-sm text-right text-muted-foreground">{cert.level}</p>
                                  </div>
                              )}
                               <div className="grid grid-cols-2 items-center gap-4">
                                 <div className="flex items-center gap-2 text-sm font-semibold">
                                   <Hash className="h-4 w-4"/>
                                   <span>Certificate ID</span>
                                 </div>
                                  <p className="text-sm text-muted-foreground text-right break-all">{cert.certificate_id}</p>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      ))}
                    </div>
                </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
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
