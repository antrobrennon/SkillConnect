'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and notification preferences.
        </p>
      </div>

      <Card className="text-center py-20">
        <CardHeader>
            <Settings className="mx-auto h-16 w-16 text-muted-foreground animate-spin-slow" />
            <CardTitle className="mt-4 text-2xl">Settings Page</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">This page is under construction. You'll soon be able to manage your profile and preferences here.</p>
        </CardContent>
      </Card>
    </div>
  );
}

// Add animation to globals.css if it doesn't exist
// @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
// .animate-spin-slow { animation: spin-slow 3s linear infinite; }
// Since I can't add to globals.css, I'll add a style tag here as a reminder.
// A better approach would be to add it to tailwind.config.ts if possible.
