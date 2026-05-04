
"use client";

import { use, Suspense, useState } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Play, ClipboardCheck, Brain, ArrowLeft, Loader2, BookOpenCheck, BookmarkPlus, CheckCircle2, MoreVertical, PowerOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useDoc, useMemoFirebase, useUser, setDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, serverTimestamp, where } from 'firebase/firestore';
import { findTopicDetails, FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';
import { toast } from '@/hooks/use-toast';
import { deactivateSubject } from '@/firebase/firestore/subject-management';

export default function SubjectDetailPageWrapper(props: { params: Promise<{ subjectId: string }> }) {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <SubjectDetailPageContent {...props} />
    </Suspense>
  );
}

function SubjectDetailPageContent({ params }: { params: Promise<{ subjectId: string }> }) {
  const { subjectId } = use(params);
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);

  const subjectRef = useMemoFirebase(() => {
    if (!db || !subjectId) return null;
    return doc(db, 'subjects', subjectId);
  }, [db, subjectId]);

  const { data: subject } = useDoc(subjectRef);

  const unitsQuery = useMemoFirebase(() => {
    if (!db || !subjectId) return null;
    return query(collection(db, 'subjects', subjectId, 'units'), orderBy('order', 'asc'));
  }, [db, subjectId]);

  const { data: units, isLoading: unitsLoading } = useCollection(unitsQuery);

  const enrollmentRef = useMemoFirebase(() => {
    if (!db || !user || !subjectId) return null;
    return doc(db, 'users', user.uid, 'activeSubjects', subjectId);
  }, [db, user, subjectId]);

  const { data: enrollment } = useDoc(enrollmentRef);

  const handleStartLearning = () => {
    if (!user || !db || !subject) return;
    setIsEnrolling(true);

    const activeSubjectData = {
      subjectId: subject.id,
      subjectName: subject.name,
      progressTracker: 0,
      lastAccessed: serverTimestamp(),
    };

    setDocumentNonBlocking(doc(db, 'users', user.uid, 'activeSubjects', subject.id), activeSubjectData, { merge: true });
    
    toast({
      title: "Subject Activated!",
      description: `${subject.name} has been added to your dashboard.`,
    });
    
    setTimeout(() => {
      setIsEnrolling(false);
      router.push('/dashboard');
    }, 1000);
  };

  const handleDeactivate = () => {
    if (!user) return;
    deactivateSubject(user.uid, subjectId);
    setShowDeactivateDialog(false);
    toast({
      title: "Subject Deactivated",
      description: "Removed from your dashboard. Your progress has been saved.",
    });
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
          <SidebarTrigger className="-ml-1" />
          <Button variant="ghost" size="sm" onClick={() => router.push('/subjects')} className="font-medium">
             <ArrowLeft className="mr-2 h-4 w-4" />
             Back to Subjects
          </Button>
          <div className="ml-auto flex items-center gap-2">
            {enrollment ? (
              <>
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Active on Dashboard
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 hover:bg-muted">
                      <MoreVertical className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem
                      className="text-red-600 dark:text-red-400 focus:text-red-700 dark:focus:text-red-300 focus:bg-red-50 dark:focus:bg-red-500/10 cursor-pointer"
                      onClick={() => setShowDeactivateDialog(true)}
                    >
                      <PowerOff className="w-4 h-4 mr-2" />
                      Deactivate Subject
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button onClick={handleStartLearning} disabled={isEnrolling} className="gap-2 shadow-sm font-headline">
                {isEnrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookmarkPlus className="h-4 w-4" />}
                Start Learning
              </Button>
            )}
          </div>
        </header>

        {/* Deactivation Confirmation Dialog */}
        <AlertDialog open={showDeactivateDialog} onOpenChange={setShowDeactivateDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Deactivate this subject?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove <span className="font-semibold text-foreground">{subject?.name || subjectId}</span> from your dashboard.
                Your quiz scores and mastery progress will be <span className="font-semibold text-foreground">safely preserved</span> — you can re-enroll at any time.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeactivate}
                className="bg-red-600 hover:bg-red-500 text-white"
              >
                <PowerOff className="w-4 h-4 mr-2" />
                Deactivate
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <main className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-full">
          <div className="mb-8">
            <h1 className="text-3xl font-headline font-bold uppercase tracking-tight text-primary">
              {subject?.name || subjectId.replace(/-/g, ' ').toUpperCase()}
            </h1>
            <p className="text-muted-foreground mt-2">Browse the syllabus and start an AI-powered study session for any topic.</p>
          </div>

          {unitsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 w-full bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : units && units.length > 0 ? (
            <Accordion type="single" collapsible className="w-full space-y-4">
              {units.map((unit) => (
                <AccordionItem key={unit.id} value={unit.id} className="border rounded-xl px-6 bg-card shadow-sm overflow-hidden">
                  <AccordionTrigger className="hover:no-underline font-headline font-bold text-lg text-left py-6">
                    Unit {unit.order}: {unit.name}
                  </AccordionTrigger>
                  <AccordionContent className="pb-6">
                    <p className="text-muted-foreground mb-6 italic">{unit.description}</p>
                    <TopicList subjectId={subjectId} unitId={unit.id} subjectData={subject} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-20 bg-muted/10 border-2 border-dashed rounded-3xl">
              <BookOpenCheck className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No units found for this subject yet.</p>
              <p className="text-xs text-muted-foreground/60 mt-2">Make sure to click "Sync 2nd Year Curriculum" on the main subjects page.</p>
            </div>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function TopicList({ subjectId, unitId, subjectData }: { subjectId: string, unitId: string, subjectData: any }) {
  const db = useFirestore();
  const { user } = useUser();
  const topicsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'subjects', subjectId, 'units', unitId, 'topics'), orderBy('order', 'asc'));
  }, [db, subjectId, unitId]);

  const { data: topics, isLoading } = useCollection(topicsQuery);

  const progressQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'learningProgress'), where('subjectId', '==', subjectId));
  }, [db, user, subjectId]);
  const { data: progressData } = useCollection(progressQuery);

  if (isLoading) return <div className="flex items-center gap-2 text-sm text-muted-foreground p-4"><Loader2 className="h-4 w-4 animate-spin" /> Loading topics...</div>;

  if (!topics || topics.length === 0) return <div className="p-4 text-sm text-muted-foreground border rounded-lg bg-muted/5">No topics listed for this unit yet.</div>;

  const uniqueTopics = Array.from(new Map(topics.map(t => [t.name.toLowerCase(), t])).values());

  const year = subjectData?.academicYear?.charAt(0) || '2';
  const branch = subjectData?.academicBranch || 'cse';
  const semester = subjectData?.academicSemester?.match(/\d+/)?.[0] || '3';

  return (
    <div className="grid gap-3 pt-2">
      {uniqueTopics.map((topic) => {
        const progress = progressData?.find(p => p.topicId === topic.id);
        const isCompleted = (progress?.masteryScore || 0) >= 80;

        return (
          <div key={topic.id} className={`flex flex-col md:flex-row items-center justify-between p-4 rounded-xl border gap-4 group transition-all duration-300 ${isCompleted ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-500/5 dark:border-emerald-500/20" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"}`}>
            <div className="flex items-center gap-3">
              <div className={`h-2 w-2 rounded-full transition-colors ${isCompleted ? "bg-emerald-500" : "bg-slate-300 group-hover:bg-primary"}`} />
              <div className="flex items-center gap-2">
                 <span className={`font-medium ${isCompleted ? "text-emerald-900 dark:text-emerald-400" : "text-slate-600 dark:text-slate-300"}`}>{topic.name}</span>
                 {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-500/10" />}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* If completed, show Mastered badge BY DEFAULT */}
              {isCompleted && (
                 <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 rounded-full text-xs font-bold animate-in fade-in duration-300 group-hover:hidden md:group-hover:hidden">
                   Mastered ({progress.masteryScore}%)
                 </div>
              )}

              {/* Action Buttons: Visible if NOT completed OR if user is hovering */}
              <div className={`gap-2 flex-wrap justify-center animate-in md:slide-in-from-right-2 duration-200 ${isCompleted ? 'hidden group-hover:flex' : 'flex'}`}>
                <Link href={`/learn/${year}/${branch}/${semester}/${subjectId}/${topic.id}`}>
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Play className="h-3 w-3" /> Learn
                  </Button>
                </Link>
                <Link href={`/quiz/${topic.id}`}>
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <ClipboardCheck className="h-3 w-3" /> {isCompleted ? "Retake Quiz" : "Quiz"}
                  </Button>
                </Link>
                <Link href={`/learn/${year}/${branch}/${semester}/${subjectId}/${topic.id}?tab=recall`}>
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Brain className="h-3 w-3" /> Recall
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
