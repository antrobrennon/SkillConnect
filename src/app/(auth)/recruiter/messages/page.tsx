
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getConversationsForUser } from '@/lib/firestore';
import type { Conversation } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, MessageSquare, User } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export default function MessagesPage() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.uid) {
            const fetchConversations = async () => {
                setLoading(true);
                const convos = await getConversationsForUser(user.uid);
                setConversations(convo);
                setLoading(false);
            };
            fetchConversations();
        }
    }, [user]);

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    if (conversations.length === 0) {
      return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Messages</h1>
                <p className="text-muted-foreground">
                Communicate with learners and manage your conversations.
                </p>
            </div>

            <Card className="text-center py-20">
                <CardHeader>
                    <MessageSquare className="mx-auto h-16 w-16 text-muted-foreground" />
                    <CardTitle className="mt-4 text-2xl">No Conversations Yet</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">When you contact a candidate, their conversation will appear here.</p>
                </CardContent>
            </Card>
        </div>
      );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Messages</h1>
                <p className="text-muted-foreground">
                All your conversations in one place.
                </p>
            </div>
            <Card>
                <CardContent className="p-0">
                    <ul className="divide-y">
                        {conversations.map(convo => {
                            const otherParticipant = convo.participantDetails[0];
                            return (
                                <li key={convo.id}>
                                    <Link href={`/recruiter/messages/${convo.id}`} className="block hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-4 p-4">
                                            <Avatar className="h-12 w-12">
                                                <AvatarImage src={otherParticipant?.photoURL ?? undefined} />
                                                <AvatarFallback><User /></AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <div className="flex justify-between">
                                                    <p className="font-semibold">{otherParticipant?.name ?? 'Unknown User'}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {formatDistanceToNow((convo.lastMessageAt as any).toDate(), { addSuffix: true })}
                                                    </p>
                                                </div>
                                                <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}

