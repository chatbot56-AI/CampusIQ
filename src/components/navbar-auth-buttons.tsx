"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';
import { Loader2 } from 'lucide-react';

export function NavbarAuthButtons() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const handleLoginClick = () => {
    if (user) {
      // Already signed in (e.g. Google session persisted) — go straight to dashboard
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex items-center gap-4">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user) {
    return (
      <nav className="ml-auto flex items-center gap-4 sm:gap-6">
        <Link href="/dashboard">
          <Button size="sm" className="font-headline font-bold">Go to Dashboard</Button>
        </Link>
      </nav>
    );
  }

  return (
    <nav className="ml-auto flex items-center gap-4 sm:gap-6">
      <button
        onClick={handleLoginClick}
        className="text-sm font-medium hover:text-primary transition-colors cursor-pointer bg-transparent border-none"
      >
        Login
      </button>
      <Link href="/signup">
        <Button size="sm" className="font-headline font-bold">Get Started</Button>
      </Link>
    </nav>
  );
}
