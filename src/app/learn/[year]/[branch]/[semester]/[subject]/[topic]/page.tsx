
"use client";

import { use, useEffect, useState, Suspense } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  BookOpen, 
  ListChecks, 
  CircleHelp, 
  Brain, 
  ArrowLeft, 
  ArrowRight, 
  ChevronRight,
  ChevronLeft,
  FileQuestion,
  Loader2
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { findTopicDetails, FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';
import { toast } from '@/hooks/use-toast';
import { useUser } from '@/firebase/auth/use-user';
import { syncGameResult } from '@/firebase/firestore/sync-stats';
import { UNIVERSAL_FLASHCARDS } from '@/lib/flashcard-registry';

export default function TopicDashboardPageWrapper(props: { params: Promise<{ year: string, branch: string, semester: string, subject: string, topic: string }> }) {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>}>
      <TopicDashboardPageContent {...props} />
    </Suspense>
  );
}

function TopicDashboardPageContent({ params }: { params: Promise<{ year: string, branch: string, semester: string, subject: string, topic: string }> }) {
  const p = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const db = useFirestore();
  const { user } = useUser();
  
  const [currentFlashcard, setCurrentFlashcard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'learn');

  useEffect(() => {
    setCurrentFlashcard(0);
    setIsFlipped(false);

    if (user?.uid && db) {
      updateDocumentNonBlocking(doc(db, 'users', user.uid), {
        lastStudiedSubjectId: p.subject,
        lastStudiedTopicId: p.topic,
        lastStudiedAt: serverTimestamp(),
      });
    }
  }, [p.topic, p.subject, user?.uid]);

  const topicRef = useMemoFirebase(() => {
    if (!db || !p.topic) return null;
    const details = findTopicDetails(p.topic);
    if (!details) return null;
    return doc(db, 'subjects', details.subjectId, 'units', details.unitId, 'topics', p.topic);
  }, [db, p.topic]);

  const { data: topicData, isLoading: loading } = useDoc(topicRef);

  const subjectTopics = FINALIZED_2ND_YEAR_CURRICULUM
    .filter(s => s.id === p.subject)
    .flatMap(s => (s.units || []).flatMap(u => (u.topics || []).map(t => ({ ...t, subjectId: s.id }))));

  const currentIndex = subjectTopics.findIndex(t => t.id === p.topic);
  const prevTopic = currentIndex > 0 ? subjectTopics[currentIndex - 1] : null;
  const nextTopic = currentIndex < subjectTopics.length - 1 ? subjectTopics[currentIndex + 1] : null;

  const renderContent = (text: string) => {
    if (!text) return null;
    
    // 1. Split by code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const code = part.replace(/^```[a-z]*\n/i, '').replace(/```$/, '').trim();
        return (
          <pre key={i} className="bg-slate-950 text-slate-50 p-6 rounded-xl my-6 overflow-x-auto font-code text-sm sm:text-base border border-slate-800 shadow-xl">
            <code>{code}</code>
          </pre>
        );
      }

      // 2. Handle tables within non-code parts
      // Matches markdown tables starting with | and containing a separator row |---|
      const subParts = part.split(/(\n?\|.*\|\n\|[-| :]*\|\n(?:\|.*\|\n?)+)/g);
      
      return subParts.map((subPart, j) => {
        if (subPart.trim().startsWith('|') && subPart.includes('|---|')) {
          const rows = subPart.trim().split('\n');
          if (rows.length < 2) return <span key={`${i}-${j}`}>{subPart}</span>;
          
          const header = rows[0].split('|').filter(c => c.trim() !== '');
          const bodyRows = rows.slice(2).map(row => row.split('|').filter(c => c.trim() !== ''));
          
          return (
            <div key={`${i}-${j}`} className="my-6 border rounded-xl overflow-hidden shadow-sm bg-card">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    {header.map((cell, k) => (
                      <TableHead key={k} className="font-bold text-primary">{cell.trim()}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bodyRows.map((row, k) => (
                    <TableRow key={k}>
                      {row.map((cell, l) => (
                        <TableCell key={l}>{cell.trim()}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          );
        }
        return <span key={`${i}-${j}`} className="whitespace-pre-wrap">{subPart}</span>;
      });
    });
  };

  if (loading) {
    return (
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="ml-2 font-headline font-bold text-lg">Loading topic...</div>
          </header>
          <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full space-y-8">
            <div className="space-y-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-12 w-3/4" />
            </div>
            <Card className="p-8">
              <div className="space-y-6">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[90%]" />
              </div>
            </Card>
          </main>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  const definitions = Array.isArray(topicData?.definitions) ? topicData.definitions : [];
  const keyPoints = Array.isArray(topicData?.keyPoints) ? topicData.keyPoints : [];
  
  const dbFlashcards = UNIVERSAL_FLASHCARDS[p.topic];
  const staticFlashcards = dbFlashcards && dbFlashcards.length > 0 
    ? dbFlashcards 
    : (Array.isArray(topicData?.recallActivities) ? topicData.recallActivities.map((r: any, idx: number) => ({
        id: `fallback-${idx}`,
        question: r.type === 'flashcard' ? r.front : (r.sentence || 'Question unavailable'),
        answer: r.type === 'flashcard' ? r.back : (r.answer || 'Answer unavailable')
      })) : []);

  const handleNavigate = (topic: any) => {
    router.push(`/learn/${p.year}/${p.branch}/${p.semester}/${topic.subjectId}/${topic.id}`);
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
          <SidebarTrigger className="-ml-1" />
          <Button variant="ghost" size="sm" onClick={() => router.push('/subjects')} className="font-medium text-muted-foreground hover:text-primary">
             <ArrowLeft className="mr-2 h-4 w-4" /> Back to Subjects
          </Button>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="outline" className="hidden sm:inline-flex bg-primary/5 text-primary border-primary/20">{p.subject.toUpperCase()}</Badge>
            <Badge className="bg-accent text-accent-foreground capitalize shadow-sm">{p.topic.split('-').join(' ')}</Badge>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full flex flex-col min-h-[calc(100vh-4rem)]">
          <div className="mb-8 space-y-2">
            <h1 className="text-4xl font-headline font-bold tracking-tight text-primary">
              {topicData?.name || p.topic.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </h1>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8 flex-1">
            <TabsList className="grid w-full grid-cols-4 lg:w-[600px] h-12 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="learn" className="flex gap-2 h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
                <BookOpen className="h-4 w-4" /> <span className="hidden sm:inline">Learn</span>
              </TabsTrigger>
              <TabsTrigger value="keypoints" className="flex gap-2 h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
                <ListChecks className="h-4 w-4" /> <span className="hidden sm:inline">Key Points</span>
              </TabsTrigger>
              <TabsTrigger value="recall" className="flex gap-2 h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
                <Brain className="h-4 w-4" /> <span className="hidden sm:inline">Recall</span>
              </TabsTrigger>
              <TabsTrigger value="quiz" className="flex gap-2 h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
                <CircleHelp className="h-4 w-4" /> <span className="hidden sm:inline">Quiz</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="learn" className="mt-0 space-y-6 focus-visible:outline-none">
              {topicData?.explanation ? (
                <>
                  <Card className="border-none shadow-md overflow-hidden rounded-2xl">
                    <div className="bg-primary/5 border-b p-4 flex items-center justify-between">
                      <span className="text-sm font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                        <BookOpen className="h-4 w-4" /> Educational Content
                      </span>
                    </div>
                    <CardContent className="p-8 md:p-12 leading-relaxed text-lg font-body">
                      {renderContent(topicData.explanation)}
                    </CardContent>
                  </Card>

                  {definitions.length > 0 && (
                    <div className="grid gap-4 md:grid-cols-2">
                      {definitions.map((def: any, i: number) => (
                        <div key={i} className="p-6 rounded-2xl border bg-card hover:border-primary/30 transition-all group shadow-sm">
                          <h4 className="font-headline font-bold text-primary mb-2 text-lg">{def.term}</h4>
                          <p className="text-muted-foreground text-sm leading-relaxed">{def.definition}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="py-20 text-center space-y-4 border-2 border-dashed rounded-3xl bg-muted/5">
                  <FileQuestion className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-muted-foreground">Detailed explanation for this topic is currently being prepared.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="keypoints" className="mt-0 focus-visible:outline-none">
              {keyPoints.length > 0 ? (
                <div className="space-y-4 max-w-3xl mx-auto">
                  {keyPoints.map((point: string, i: number) => (
                    <Card key={i} className="hover:shadow-lg transition-all border-l-4 border-l-primary group">
                      <CardContent className="p-6 flex gap-4 items-start">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold">
                          {i + 1}
                        </div>
                        <p className="text-lg font-medium pt-0.5">{point}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-4 border-2 border-dashed rounded-3xl bg-muted/5">
                  <ListChecks className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-muted-foreground">Key takeaways for this topic have not been added yet.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="recall" className="mt-0 focus-visible:outline-none">
              <div className="max-w-xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-headline font-bold">Active Recall Session</h3>
                  <p className="text-muted-foreground">Test your memory before taking the formal quiz.</p>
                </div>

                {staticFlashcards.length > 0 ? (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center text-sm font-mono text-muted-foreground">
                      <span>CARD {currentFlashcard + 1} OF {staticFlashcards.length}</span>
                      <Progress value={((currentFlashcard + 1) / staticFlashcards.length) * 100} className="w-32" />
                    </div>

                    {/* The Flashcard UI */}
                    <div 
                      onClick={() => setIsFlipped(!isFlipped)}
                      className="h-64 w-full cursor-pointer group"
                      style={{ perspective: "1000px" }}
                    >
                      <div 
                        className="relative h-full w-full transition-all duration-500" 
                        style={{ 
                          transformStyle: 'preserve-3d',
                          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                        }}
                      >
                        {/* Front */}
                        <div className="absolute inset-0 bg-card border-2 border-primary/20 rounded-2xl flex items-center justify-center p-8 shadow-xl backface-hidden" style={{ backfaceVisibility: 'hidden' }}>
                          <h3 className="text-2xl font-bold text-center leading-tight text-primary">{staticFlashcards[currentFlashcard].question}</h3>
                          <div className="absolute bottom-4 text-xs text-muted-foreground uppercase tracking-widest font-bold">Click to reveal answer</div>
                        </div>
                        {/* Back */}
                        <div className="absolute inset-0 bg-primary/5 border-2 border-primary/40 rounded-2xl flex items-center justify-center p-8 backface-hidden shadow-inner" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                          <p className="text-xl text-center font-medium leading-relaxed text-foreground">{staticFlashcards[currentFlashcard].answer}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <Button 
                        disabled={currentFlashcard === 0} 
                        onClick={() => { setCurrentFlashcard(c => c - 1); setIsFlipped(false); }}
                        variant="outline" className="flex-1 h-12 rounded-xl"
                      >
                        <ChevronLeft className="mr-2 h-5 w-5" /> Back
                      </Button>
                      <Button 
                        onClick={async () => {
                          if (currentFlashcard < staticFlashcards.length - 1) {
                            setCurrentFlashcard(c => c + 1);
                            setIsFlipped(false);
                          } else {
                            if (user) {
                              await syncGameResult(user.uid, p.topic, 100, 'recall', topicData?.name || p.topic.split('-').join(' '), p.subject);
                            }
                            toast({ title: "Session Finished!", description: "Recall sessions stat updated successfully." });
                          }
                        }}
                        className="flex-1 h-12 rounded-xl"
                      >
                        {currentFlashcard === staticFlashcards.length - 1 ? "Finish Session" : "Next Card"} <ChevronRight className="ml-2 h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="py-20 text-center space-y-4 border-2 border-dashed rounded-3xl bg-muted/5">
                    <Brain className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                    <p className="text-muted-foreground">Recall activities are not available for this topic yet.</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="quiz" className="mt-0 focus-visible:outline-none">
              <div className="max-w-2xl auto">
                <Card className="text-center p-12 space-y-8 rounded-3xl border-2 border-dashed bg-muted/5">
                  <div className="flex justify-center">
                    <div className="p-6 rounded-full bg-primary/10">
                      <CircleHelp className="h-16 w-16 text-primary" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-3xl font-headline font-bold">Interactive Topic Quiz</h3>
                    <p className="text-muted-foreground text-lg">
                      Test your knowledge with a set of MCQs and more.
                    </p>
                  </div>
                  <Link href={`/quiz/${p.topic}`} className="w-full">
                    <Button className="w-full h-14 text-xl font-headline rounded-2xl shadow-xl hover:scale-105 transition-transform group">
                      Start Quiz <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-12 pt-8 border-t">
            <div className="flex flex-col sm:flex-row justify-between items-stretch gap-4">
              <div className="flex-1">
                <Button 
                  variant="outline" 
                  className="w-full h-auto py-4 px-6 flex flex-col items-start gap-1 border-2 hover:border-primary/30 transition-all rounded-2xl"
                  disabled={!prevTopic}
                  onClick={() => prevTopic && handleNavigate(prevTopic)}
                >
                  <div className="flex items-center gap-2 text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
                    <ChevronLeft className="h-3 w-3" /> Previous Topic
                  </div>
                  <div className="font-headline font-bold text-base line-clamp-1 text-left w-full text-primary">
                    {prevTopic ? prevTopic.name : 'Start of Subject'}
                  </div>
                </Button>
              </div>

              <div className="flex-1">
                <Button 
                  variant="outline" 
                  className="w-full h-auto py-4 px-6 flex flex-col items-end gap-1 border-2 hover:border-primary/30 transition-all rounded-2xl"
                  disabled={!nextTopic}
                  onClick={() => nextTopic && handleNavigate(nextTopic)}
                >
                  <div className="flex items-center gap-2 text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
                    Next Topic <ChevronRight className="h-3 w-3" />
                  </div>
                  <div className="font-headline font-bold text-base line-clamp-1 text-right w-full text-primary">
                    {nextTopic ? nextTopic.name : 'Subject Completed'}
                  </div>
                </Button>
              </div>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
