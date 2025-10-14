
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MoreHorizontal, Users } from 'lucide-react';
import Link from 'next/link';
import { placeholderImages } from '@/lib/placeholder-images';

// Mock data for candidates
const candidates = [
  {
    id: 1,
    name: 'Alice Johnson',
    job: 'Frontend Developer',
    avatarId: 'user-avatar-1',
    status: 'New',
    appliedDate: '2023-10-10',
  },
  {
    id: 2,
    name: 'Bob Williams',
    job: 'Cloud Engineer',
    avatarId: 'user-avatar-2',
    status: 'In Review',
    appliedDate: '2023-10-09',
  },
  {
    id: 3,
    name: 'Charlie Brown',
    job: 'Frontend Developer',
    avatarId: 'user-avatar-1',
    status: 'Contacted',
    appliedDate: '2023-10-08',
  },
   {
    id: 4,
    name: 'Diana Prince',
    job: 'UX/UI Designer',
    avatarId: 'user-avatar-2',
    status: 'New',
    appliedDate: '2023-10-11',
  },
];


export default function CandidatesPage() {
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
                        {candidates.length > 0 ? candidates.map(candidate => (
                            <TableRow key={candidate.id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={placeholderImages.find(p => p.id === candidate.avatarId)?.imageUrl} alt={candidate.name} />
                                            <AvatarFallback>{candidate.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span>{candidate.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{candidate.job}</TableCell>
                                <TableCell>
                                    <Badge variant={candidate.status === 'New' ? 'default' : 'secondary'}>
                                        {candidate.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{new Date(candidate.appliedDate).toLocaleDateString()}</TableCell>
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
                                                <Link href={`/recruiter/candidates/${candidate.id}`}>View Profile</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>Contact</DropdownMenuItem>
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
