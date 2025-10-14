
'use client';

import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { ArrowLeft, Briefcase, Mail, Phone } from 'lucide-react';
import Link from 'next/link';

// Mock data - in a real app, you would fetch this based on the ID
const candidates = [
  {
    id: 1,
    name: 'Alice Johnson',
    job: 'Frontend Developer',
    avatarId: 'user-avatar-1',
    status: 'New',
    appliedDate: '2023-10-10',
    email: 'alice.j@example.com',
    phone: '123-456-7890',
    bio: 'Creative Frontend Developer with a passion for building intuitive and performant user interfaces. Proficient in React, Next.js, and modern CSS frameworks.',
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Figma'],
  },
  {
    id: 2,
    name: 'Bob Williams',
    job: 'Cloud Engineer',
    avatarId: 'user-avatar-2',
    status: 'In Review',
    appliedDate: '2023-10-09',
    email: 'bob.w@example.com',
    phone: '987-654-3210',
    bio: 'Experienced Cloud Engineer specializing in AWS and infrastructure as code. Certified AWS Solutions Architect with a track record of designing scalable and resilient cloud solutions.',
    skills: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'CI/CD'],
  },
  {
    id: 3,
    name: 'Charlie Brown',
    job: 'Frontend Developer',
    avatarId: 'user-avatar-1',
    status: 'Contacted',
    appliedDate: '2023-10-08',
    email: 'charlie.b@example.com',
    phone: '555-555-5555',
    bio: 'Aspiring developer eager to contribute to a fast-paced team. Strong foundation in HTML, CSS, and JavaScript, with recent experience in React.',
     skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
  },
   {
    id: 4,
    name: 'Diana Prince',
    job: 'UX/UI Designer',
    avatarId: 'user-avatar-2',
    status: 'New',
    appliedDate: '2023-10-11',
    email: 'diana.p@example.com',
    phone: '111-222-3333',
    bio: 'User-centric designer focused on creating seamless and beautiful experiences. Skilled in the entire design process from user research to high-fidelity prototyping.',
    skills: ['UX Research', 'Wireframing', 'Prototyping', 'Figma', 'Adobe XD'],
  },
];

export default function CandidateProfilePage() {
  const params = useParams();
  const candidateId = params.id;

  // Find the candidate from mock data
  const candidate = candidates.find(c => c.id.toString() === candidateId);

  if (!candidate) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Card>
                <CardHeader>
                    <CardTitle>Candidate Not Found</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-4">Sorry, we couldn't find a candidate with that ID.</p>
                    <Button asChild>
                        <Link href="/recruiter/candidates">
                            <ArrowLeft className="mr-2" />
                            Back to Candidates
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
  }

  const avatarSrc = placeholderImages.find(p => p.id === candidate.avatarId)?.imageUrl;

  return (
    <div className="space-y-8">
        <div>
            <Button variant="ghost" asChild className="mb-4">
                <Link href="/recruiter/candidates">
                    <ArrowLeft className="mr-2 h-4 w-4"/>
                    Back to all candidates
                </Link>
            </Button>
            <div className="flex items-start gap-6">
                <Avatar className="h-24 w-24 border-4 border-background shadow-md">
                    <AvatarImage src={avatarSrc} alt={candidate.name} />
                    <AvatarFallback className="text-3xl">{candidate.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <h1 className="text-4xl font-bold font-headline">{candidate.name}</h1>
                    <p className="text-lg text-muted-foreground flex items-center gap-2 mt-1">
                        <Briefcase className="h-5 w-5" /> Applying for {candidate.job}
                    </p>
                    <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-2"><Mail className="h-4 w-4" /> {candidate.email}</span>
                        <span className="flex items-center gap-2"><Phone className="h-4 w-4" /> {candidate.phone}</span>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <Button>Contact Candidate</Button>
                    <Badge variant={candidate.status === 'New' ? 'default' : 'secondary'} className="text-sm py-1 px-3">{candidate.status}</Badge>
                </div>
            </div>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Professional Summary</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">{candidate.bio}</p>
            </CardContent>
        </Card>

         <Card>
            <CardHeader>
                <CardTitle>Skills</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                    {candidate.skills.map(skill => (
                        <Badge key={skill} variant="secondary" className="text-base font-normal">{skill}</Badge>
                    ))}
                </div>
            </CardContent>
        </Card>

    </div>
  );
}
