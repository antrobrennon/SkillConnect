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
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Briefcase,
  GitFork,
} from 'lucide-react';

const navItems = [
  { href: '/learner/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/learner/jobs', icon: Briefcase, label: 'Jobs' },
  { href: '/learner/certificates', icon: GraduationCap, label: 'My Certificates' },
  { href: '/learner/messages', icon: MessageSquare, label: 'Messages' },
  { href: '/learner/settings', icon: Settings, label: 'Settings' },
];

export default function LearnerSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/learner/dashboard" className="flex items-center gap-2 font-headline text-lg font-semibold text-primary">
            <GitFork className="h-6 w-6" />
            <span>SkillConnect Pro</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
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
