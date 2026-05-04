"use client";

import { useState, useEffect, useMemo } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Layers, LayoutList, Puzzle, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { findTopicDetails, FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

const games = [
  {
    id: 'flashcards',
    name: 'Smart Flashcards',
    description: 'Classic active recall for key terms and concepts.',
    icon: Layers,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  {
    id: 'fill_in_the_blank',
    name: 'Context Fillers',
    description: 'Fill in the blanks to test your contextual understanding.',
    icon: LayoutList,
    color: 'text-accent',
    bg: 'bg-accent/10'
  },
  {
    id: 'matching',
    name: 'Concept Matcher',
    description: 'Connect related definitions, diagrams, and processes.',
    icon: Puzzle,
    color: 'text-orange-500',
    bg: 'bg-orange-50'
  },
  {
    id: 'rapid',
    name: 'Rapid Fire',
    description: 'Race against time to identify correct statements.',
    icon: Brain,
    color: 'text-green-600',
    bg: 'bg-green-50'
  }
];

export default function GamesPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeSubjectsQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(collection(db, 'users', user.uid, 'activeSubjects'));
  }, [user, db]);
  const { data: activeSubjects, isLoading: isActiveSubjectsLoading } = useCollection(activeSubjectsQuery);

  const progressQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(collection(db, 'users', user.uid, 'learningProgress'));
  }, [user, db]);
  const { data: progress, isLoading: isProgressLoading } = useCollection(progressQuery);

  const activeTopics = useMemo(() => {
    if (!activeSubjects || activeSubjects.length === 0) return [];
    
    let topicsList: Array<{ id: string, name: string, subjectName: string, masteryScore: number }> = [];

    activeSubjects.forEach(activeSub => {
       const subject = FINALIZED_2ND_YEAR_CURRICULUM.find(s => s.id === activeSub.subjectId);
       if (subject && subject.units) {
         subject.units.forEach(unit => {
           if (unit.topics) {
             unit.topics.forEach(topic => {
               const topicProgress = progress?.find(p => p.topicId === topic.id);
               topicsList.push({
                 id: topic.id,
                 name: topic.name,
                 subjectName: subject.name,
                 masteryScore: topicProgress ? (topicProgress.masteryScore || 0) : 0
               });
             });
           }
         });
       }
    });

    // Sort so topics with some progress are at the top, then alphabetically
    return topicsList.sort((a, b) => b.masteryScore - a.masteryScore || a.name.localeCompare(b.name));
  }, [activeSubjects, progress]);

  const isLoadingTopics = isActiveSubjectsLoading || isProgressLoading;

  const handleStartActivity = (topicId: string) => {
    const details = findTopicDetails(topicId);
    if (!details) return;

    setIsSelectorOpen(false);

    // Context Fillers has its own dedicated secure game page
    if (selectedActivity === 'fill_in_the_blank') {
      window.location.href = `/games/secure-vault/context/${topicId}`;
      return;
    }

    // Concept Matcher has its own dedicated secure game page
    if (selectedActivity === 'matching') {
      window.location.href = `/games/secure-vault/matcher/${topicId}`;
      return;
    }

    // Smart Flashcards has its own dedicated secure game page
    if (selectedActivity === 'flashcards') {
      window.location.href = `/games/secure-vault/flashcards/${topicId}`;
      return;
    }

    // Rapid Fire has its own dedicated secure game page
    if (selectedActivity === 'rapid') {
      window.location.href = `/games/secure-vault/rapid/${topicId}`;
      return;
    }

    // Other games route to the topic page with the recall tab
    const subject = FINALIZED_2ND_YEAR_CURRICULUM.find(s => s.id === details.subjectId);
    const year = subject?.academicYear || '2';
    const branch = subject?.academicBranch || 'cse';
    const semester = subject?.academicSemester || '3';
    router.push(`/learn/${year}/${branch}/${semester}/${details.subjectId}/${topicId}?tab=recall&activity=${selectedActivity}`);
  };

  const openTopicSelector = (gameId: string) => {
    setSelectedActivity(gameId);
    setIsSelectorOpen(true);
  };

  const handleExploreSubjects = () => {
    setIsSelectorOpen(false);
    router.push('/subjects');
  };

  if (!mounted) return null;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="ml-2 font-headline font-bold text-lg">Memory Booster Games</div>
        </header>
        <main className="flex-1 p-4 md:p-8">
           <div className="max-w-4xl mx-auto mb-12 text-center">
             <h1 className="text-4xl font-headline font-bold mb-4">Train Your Brain</h1>
             <p className="text-xl text-muted-foreground">Select an activity to strengthen your academic retention.</p>
           </div>

           <div className="grid gap-6 md:grid-cols-2 max-w-5xl mx-auto">
             {games.map((game) => (
               <Card key={game.id} className="group hover:shadow-lg transition-all border-2 hover:border-primary/20">
                 <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                    <div className={`p-4 rounded-2xl ${game.bg} ${game.color}`}>
                      <game.icon className="h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="font-headline text-2xl">{game.name}</CardTitle>
                      <CardDescription className="text-md">{game.description}</CardDescription>
                    </div>
                 </CardHeader>
                 <CardFooter className="bg-muted/30 p-4 border-t">
                    <Button 
                      className="w-full font-headline group" 
                      variant="ghost"
                      onClick={() => openTopicSelector(game.id)}
                    >
                      Select a Topic to Start
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                 </CardFooter>
               </Card>
             ))}
           </div>

           {/* Topic Selector Modal */}
           <Dialog open={isSelectorOpen} onOpenChange={setIsSelectorOpen}>
             <DialogContent className="sm:max-w-[500px] rounded-2xl">
               <DialogHeader>
                 <DialogTitle className="text-2xl font-headline font-bold">Pick a Topic</DialogTitle>
                 <DialogDescription>
                   Choose one of your active topics to start this activity.
                 </DialogDescription>
               </DialogHeader>
               
               <div className="py-4">
                 {isLoadingTopics ? (
                   <div className="flex flex-col items-center justify-center py-10 gap-2">
                     <Loader2 className="h-8 w-8 animate-spin text-primary" />
                     <p className="text-sm text-muted-foreground">Loading your topics...</p>
                   </div>
                 ) : activeTopics && activeTopics.length > 0 ? (
                   <ScrollArea className="h-[300px] pr-4">
                     <div className="space-y-3">
                       {activeTopics.map((item) => (
                         <div 
                           key={item.id} 
                           className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent/5 cursor-pointer transition-colors group"
                           onClick={() => handleStartActivity(item.id)}
                         >
                           <div className="flex-1 min-w-0 pr-4">
                             <div className="font-bold text-sm truncate">{item.name}</div>
                             <div className="text-xs text-muted-foreground truncate">{item.subjectName}</div>
                           </div>
                           <Badge variant="outline" className="shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                             {item.masteryScore}% Mastery
                           </Badge>
                         </div>
                       ))}
                     </div>
                   </ScrollArea>
                 ) : (
                   <div className="text-center py-10 space-y-4">
                     <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                     <p className="text-muted-foreground text-sm">No active topics found. Start studying a subject to see topics here.</p>
                     <Button variant="outline" onClick={handleExploreSubjects}>Explore Subjects</Button>
                   </div>
                 )}
               </div>

               <DialogFooter>
                 <Button variant="ghost" onClick={() => setIsSelectorOpen(false)} className="rounded-xl">Cancel</Button>
               </DialogFooter>
             </DialogContent>
           </Dialog>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
