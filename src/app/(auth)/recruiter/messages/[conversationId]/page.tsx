
'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getMessages, sendMessage } from '@/lib/firestore';
import type { Message } from '@/lib/types';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Loader2, Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';


export default function ConversationPage() {
    const params = useParams();
    const conversationId = params.conversationId as string;
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const scrollToBottom = () => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        };
        scrollToBottom();
    }, [messages]);


    useEffect(() => {
        if (conversationId) {
            setLoading(true);
            const unsubscribe = getMessages(conversationId, (loadedMessages) => {
                setMessages(loadedMessages);
                setLoading(false);
            });
            return () => unsubscribe();
        }
    }, [conversationId]);
    
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (user && conversationId && newMessage.trim()) {
            await sendMessage(conversationId, user.uid, newMessage);
            setNewMessage('');
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-theme(spacing.24))]">
            <div className="flex-shrink-0 mb-4">
                <Button variant="ghost" asChild>
                    <Link href="/recruiter/messages">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to all conversations
                    </Link>
                </Button>
            </div>
            <Card className="flex-1 flex flex-col">
                <CardContent className="flex-1 overflow-auto p-6 space-y-4">
                    {loading ? (
                        <div className="flex h-full items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : (
                        messages.map(message => (
                            <div key={message.id} className={cn('flex items-end gap-2', message.senderId === user?.uid ? 'justify-end' : 'justify-start')}>
                                <div className={cn(
                                    "rounded-lg px-4 py-2 max-w-sm",
                                    message.senderId === user?.uid
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted"
                                )}>
                                    <p>{message.text}</p>
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </CardContent>
                <CardFooter className="p-4 border-t">
                    <form onSubmit={handleSendMessage} className="flex w-full items-center space-x-2">
                        <Input
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            autoComplete="off"
                        />
                        <Button type="submit" size="icon" disabled={!newMessage.trim()}>
                            <Send className="h-4 w-4" />
                            <span className="sr-only">Send</span>
                        </Button>
                    </form>
                </CardFooter>
            </Card>
        </div>
    );
}
