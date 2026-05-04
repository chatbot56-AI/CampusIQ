
"use client";

import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, GraduationCap, ArrowRight, Loader2, BookX, RefreshCcw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';

export default function SubjectsPage() {
  const db = useFirestore();
  const [isSyncing, setIsSyncing] = useState(false);

  const subjectsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'subjects');
  }, [db]);

  const { data: subjects, isLoading } = useCollection(subjectsQuery);

  const handleSyncSyllabus = async () => {
    if (!db) return;
    setIsSyncing(true);
    
    try {
      const batch = writeBatch(db);
      const now = new Date().toISOString();

      FINALIZED_2ND_YEAR_CURRICULUM.forEach((sub: any) => {
        const subjectRef = doc(db, 'subjects', sub.id);
        const { units, ...subjectData } = sub;
        
        // Write Subject
        batch.set(subjectRef, {
          ...subjectData,
          createdAt: now,
          updatedAt: now,
        }, { merge: true });

        // Write nested Units and Topics if they exist
        if (units) {
          units.forEach((unit: any) => {
            const unitRef = doc(db, 'subjects', sub.id, 'units', unit.id);
            const { topics, ...unitData } = unit;

            batch.set(unitRef, {
              ...unitData,
              subjectId: sub.id,
              createdAt: now,
              updatedAt: now,
            }, { merge: true });

            if (topics) {
              topics.forEach((topic: any) => {
                const topicRef = doc(db, 'subjects', sub.id, 'units', unit.id, 'topics', topic.id);
                const { id, name, order, ...richContent } = topic;
                
                batch.set(topicRef, {
                  id,
                  name,
                  order,
                  ...richContent,
                  subjectId: sub.id,
                  unitId: unit.id,
                  createdAt: now,
                  updatedAt: now,
                }, { merge: true });
              });
            }
          });
        }
      });

      await batch.commit();
      
      toast({
        title: "Curriculum Updated",
        description: "The 2nd-year curriculum data has been successfully synced."
      });
    } catch (error: any) {
      console.error("Sync Error:", error);
      const permissionError = new FirestorePermissionError({
        path: 'subjects',
        operation: 'write',
      });
      errorEmitter.emit('permission-error', permissionError);
      
      toast({
        variant: "destructive",
        title: "Sync Failed",
        description: "Could not sync the curriculum data."
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="ml-2 font-headline font-bold text-lg">My Subjects</div>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-headline font-bold">Curriculum</h1>
              <p className="text-muted-foreground">Browse your academic subjects and personalized study topics</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 font-headline h-10 border-primary/20 bg-primary/5 text-primary hover:bg-primary/10" 
                onClick={handleSyncSyllabus}
                disabled={isSyncing}
              >
                {isSyncing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCcw className="h-4 w-4" />
                )}
                Sync 2nd Year Curriculum
              </Button>
              <Badge variant="outline" className="hidden sm:flex gap-1 py-1 px-3 h-10">
                <GraduationCap className="h-3 w-3" /> CSE Branch
              </Badge>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground animate-pulse font-medium">Loading your curriculum...</p>
            </div>
          ) : subjects && subjects.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {subjects.map((subject) => (
                <Card key={subject.id} className="flex flex-col hover:border-primary/50 transition-colors group shadow-sm">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <div className="p-2 rounded bg-primary/10">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <Badge variant="secondary" className="font-bold">
                        Semester {subject.academicSemester || '?'}
                      </Badge>
                    </div>
                    <CardTitle className="font-headline text-xl group-hover:text-primary transition-colors">
                      {subject.name}
                    </CardTitle>
                    <CardDescription className="line-clamp-2">{subject.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="flex gap-4 text-sm text-muted-foreground mt-2">
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">Year {subject.academicYear}</span>
                        <span>Year</span>
                      </div>
                      <div className="flex flex-col border-l pl-4">
                        <span className="font-semibold text-foreground uppercase">{subject.academicBranch}</span>
                        <span>Branch</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Link href={`/subjects/${subject.id}`} className="w-full">
                      <Button className="w-full font-headline group">
                        Explore Topics
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-muted/20 rounded-3xl border-2 border-dashed">
              <BookX className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-headline font-bold mb-2">No subjects found</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-8 px-4">
                Click the sync button to load the finalized 2nd-year Computer Science curriculum.
              </p>
              <Button onClick={handleSyncSyllabus} className="gap-2 font-headline" disabled={isSyncing}>
                {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
                Sync My Syllabus
              </Button>
            </div>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
