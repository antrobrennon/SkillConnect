'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  Briefcase,
  Users,
  GitFork,
  PlusCircle,
} from 'lucide-react';
import { Button } from '../ui/button';

const navItems = [
  { href: '/recruiter/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/recruiter/jobs', icon: Briefcase, label: 'Job Postings' },
  { href: '/recruiter/candidates', icon: Users, label: 'Candidates' },
  { href: '/recruiter/messages', icon: MessageSquare, label: 'Messages' },
  { href: '/recruiter/settings', icon: Settings, label: 'Settings' },
];

export default function RecruiterSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/recruiter/dashboard" className="flex items-center gap-2 font-headline text-lg font-semibold text-primary">
            <GitFork className="h-6 w-6" />
            <span>SkillConnect Pro</span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="flex flex-col">
        <div className="p-2">
            <Link href="/recruiter/jobs/new">
                <Button className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4"/>
                    Post New Job
                </Button>
            </Link>
        </div>
        <SidebarMenu className="flex-1">
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        {/* Can add footer content here if needed */}
      </SidebarFooter>
    </Sidebar>
  );
}
