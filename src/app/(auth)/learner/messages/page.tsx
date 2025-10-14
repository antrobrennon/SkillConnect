'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

export default function MessagesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Messages</h1>
        <p className="text-muted-foreground">
          Communicate with recruiters and manage your conversations.
        </p>
      </div>

      <Card className="text-center py-20">
        <CardHeader>
            <MessageSquare className="mx-auto h-16 w-16 text-muted-foreground" />
            <CardTitle className="mt-4 text-2xl">Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">The messaging feature is currently under development. <br /> You'll soon be able to connect with recruiters directly from here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
