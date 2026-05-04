"use client";

import { 
  BrainCircuit, 
  LayoutDashboard, 
  BookOpen, 
  Gamepad2, 
  LineChart, 
  Settings, 
  LogOut,
  GraduationCap,
  ChevronRight
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useAuth, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const db = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);

  const { data: profile } = useDoc(userDocRef);

  const menuItems = [
    { title: 'Dashboard', icon: LayoutDashboard, url: '/dashboard' },
    { title: 'Subjects', icon: BookOpen, url: '/subjects' },
    { title: 'Memory Games', icon: Gamepad2, url: '/games' },
    { title: 'Analytics', icon: LineChart, url: '/analytics' },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      // central error handling or silent fail
    }
  };

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-4">
          <BrainCircuit className="h-6 w-6 text-primary" />
          <span className="font-headline font-bold text-xl group-data-[collapsible=icon]:hidden">CampusIQ</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <motion.div whileHover={{ scale: 1.03 }} transition={{ type: "spring", stiffness: 400, damping: 10 }}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={pathname === item.url}
                      tooltip={item.title}
                      className="hover:bg-primary/10 hover:text-primary transition-colors group"
                    >
                      <Link href={item.url}>
                        <item.icon className="group-hover:text-primary group-hover:drop-shadow-[0_0_8px_rgba(139,92,246,0.8)] transition-all" />
                        <span className="group-hover:drop-shadow-[0_0_8px_rgba(139,92,246,0.5)] transition-all">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </motion.div>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel>Academic Profile</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  size="lg" 
                  className="hover:bg-sidebar-accent transition-colors border border-transparent hover:border-border"
                  tooltip="Update Academic Info"
                >
                  <Link href="/settings">
                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <GraduationCap className="size-5" />
                    </div>
                    <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                      <span className="truncate font-bold">
                        {profile?.year ? `${profile.year}${['st', 'nd', 'rd', 'th'][parseInt(profile.year) - 1] || 'th'} Year` : 'New'} - {profile?.branch?.toUpperCase() || 'Student'}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {profile?.semester ? `Semester ${profile.semester}` : 'Set profile'}
                      </span>
                    </div>
                    <ChevronRight className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <motion.div whileHover={{ scale: 1.03 }} transition={{ type: "spring", stiffness: 400, damping: 10 }}>
              <SidebarMenuButton asChild tooltip="Settings" className="hover:bg-primary/10 hover:text-primary transition-colors group">
                <Link href="/settings">
                  <Settings className="group-hover:text-primary group-hover:drop-shadow-[0_0_8px_rgba(139,92,246,0.8)] transition-all" />
                  <span className="group-hover:drop-shadow-[0_0_8px_rgba(139,92,246,0.5)] transition-all">Settings</span>
                </Link>
              </SidebarMenuButton>
            </motion.div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <motion.div whileHover={{ scale: 1.03 }} transition={{ type: "spring", stiffness: 400, damping: 10 }}>
              <SidebarMenuButton 
                tooltip="Logout" 
                className="text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors group"
                onClick={handleLogout}
              >
                <LogOut className="group-hover:drop-shadow-[0_0_8px_rgba(239,68,68,0.8)] transition-all" />
                <span className="group-hover:drop-shadow-[0_0_8px_rgba(239,68,68,0.5)] transition-all">Logout</span>
              </SidebarMenuButton>
            </motion.div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
