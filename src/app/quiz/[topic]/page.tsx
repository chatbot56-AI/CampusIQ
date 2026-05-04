
"use client";

import { use, useEffect, useState, useRef } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { 
  Trophy, 
  ArrowLeft, 
  BrainCircuit, 
  CheckCircle2, 
  XCircle, 
  RefreshCcw, 
  BookOpenCheck,
  Sparkles,
  Loader2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { findTopicDetails, FINALIZED_2ND_YEAR_CURRICULUM, getSubjectTopicCount } from '@/lib/curriculum';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useCollection, useMemoFirebase, useUser, setDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, writeBatch, getDocs, getDoc, setDoc, where, serverTimestamp } from 'firebase/firestore';
// MASTERY CALCULATION
import { calculateMastery, type TopicProgress } from '@/lib/mastery';
import { generateTopicQuiz } from '@/ai/flows/generate-topic-quiz';
import { toast } from '@/hooks/use-toast';
import { syncGameResult, syncQuizStats } from '@/firebase/firestore/sync-stats';
import { updateStreakOnQuizComplete } from '@/firebase/firestore/streak-logic';

export default function QuizPage({ params }: { params: Promise<{ topic: string }> }) {
  const p = use(params);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const quizStartTime = useRef<number>(Date.now());
  
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();

  const questionsQuery = useMemoFirebase(() => {
    if (!db || !p.topic) return null;
    const details = findTopicDetails(p.topic);
    if (!details) return null;
    return query(
      collection(db, 'subjects', details.subjectId, 'units', details.unitId, 'topics', p.topic, 'questions'),
      orderBy('createdAt', 'asc')
    );
  }, [db, p.topic]);

  const { data: questions, isLoading: loading } = useCollection(questionsQuery);

  useEffect(() => {
    if (user?.uid) {
      const details = findTopicDetails(p.topic);
      if (details) {
        setDocumentNonBlocking(doc(db, 'users', user.uid), {
          lastStudiedSubjectId: details.subjectId,
          lastStudiedTopicId: p.topic,
          lastStudiedAt: serverTimestamp(),
        }, { merge: true });
      }
    }
  }, [p.topic, user?.uid, db]);

  const handleGenerateQuiz = async () => {
    const details = findTopicDetails(p.topic);
    if (!details) {
      toast({ variant: "destructive", title: "Topic not found", description: "Could not identify this topic in the curriculum." });
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateTopicQuiz({
        topicName: details.topic.name,
        syllabusContent: details.topic.content || "Standard academic knowledge.",
        difficulty: 'medium'
      });

      if (result.error) throw new Error(result.error);
      if (!result.data) throw new Error("No quiz data received.");

      const batch = writeBatch(db);
      const questionsColRef = collection(db, 'subjects', details.subjectId, 'units', details.unitId, 'topics', p.topic, 'questions');
      
      result.data.questions.forEach((q) => {
        const newDocRef = doc(questionsColRef);
        batch.set(newDocRef, {
          topicId: p.topic,
          type: q.type,
          questionText: q.question,
          options: q.options || [],
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          difficulty: 'medium',
          generatedByAI: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });

      await batch.commit();
      toast({ title: "Quiz Generated!", description: "The AI has finished crafting your personalized quiz." });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: error.message || "Something went wrong while creating the quiz."
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNext = () => {
    if (!questions) return;
    const question = questions[currentQuestion];
    const isCorrect = selectedAnswer === question.correctAnswer;
    const finalScore = isCorrect ? score + 1 : score;

    if (isCorrect) {
      setScore(s => s + 1);
    }
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(c => c + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setFinished(true);

      const percentage = Math.round((finalScore / questions.length) * 100);
      const PASS_THRESHOLD = 75;

      if (user && db) {
        const details = findTopicDetails(p.topic);
        const subjectId = details?.subjectId;
        if (!subjectId) return;

        const subject = FINALIZED_2ND_YEAR_CURRICULUM.find(s => s.id === subjectId);

        // Always sync the result — this writes isWeakTopic and status
        // to learningProgress so Analytics can track weak/strong topics
        syncGameResult(user.uid, p.topic, percentage, 'quiz', details?.topic?.name, subject?.name);

        // Record time and overall stats
        const sessionDurationSeconds = Math.round((Date.now() - quizStartTime.current) / 1000);
        syncQuizStats(user.uid, percentage, sessionDurationSeconds);

        // MASTERY CALCULATION — update cumulative progress on every attempt
        (async () => {
          try {
            const masteryRef = doc(db, 'users', user.uid, 'progress', p.topic);
            const existingSnap = await getDoc(masteryRef);
            const prev = existingSnap.exists() ? existingSnap.data() : undefined;

            const updatedProgress: TopicProgress = {
              totalCorrect: (prev?.totalCorrect ?? 0) + finalScore,
              totalAttempted: (prev?.totalAttempted ?? 0) + questions.length,
              attemptCount: (prev?.attemptCount ?? 0) + 1,
              lastAttemptDate: new Date(),
            };

            const { masteryPercent, masteryLabel } = calculateMastery(updatedProgress);

            await setDoc(masteryRef, {
              topicId: p.topic,
              topicName: details?.topic?.name || p.topic,
              subjectId: subjectId,
              subjectName: subject?.name || '',
              totalCorrect: updatedProgress.totalCorrect,
              totalAttempted: updatedProgress.totalAttempted,
              attemptCount: updatedProgress.attemptCount,
              masteryPercent,
              masteryLabel,
              lastAttemptDate: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }, { merge: true });
          } catch (err) {
            console.error('[MasteryCalc] Error updating progress:', err);
          }
        })();

        if (percentage >= PASS_THRESHOLD) {
          // 1. Update Topic Mastery in Firestore
          const progressRef = doc(db, 'users', user.uid, 'learningProgress', p.topic);
          const progressData = {
            id: p.topic,
            userId: user.uid,
            topicId: p.topic,
            topicName: details?.topic?.name || p.topic,
            subjectId: subjectId,
            subjectName: subject?.name || '',
            masteryScore: percentage,
            lastAttemptDate: new Date().toISOString(),
            totalAttempts: 1, 
            averageScore: percentage,
            currentAdaptiveDifficulty: percentage > 90 ? 'hard' : 'medium',
            updatedAt: new Date().toISOString(),
          };
          
          setDocumentNonBlocking(progressRef, progressData, { merge: true });

          // 2. Trigger the Daily Streak Update (Midnight Normalization)
          updateStreakOnQuizComplete(user.uid).catch(console.error);

          // 3. Success toast
          toast({
            title: "Mastery Achieved! 🏆",
            description: `Score: ${percentage}%. Your learning streak has been updated.`,
          });

          // 4. Universal Dynamic Subject Mastery Roll-up
          const totalTopicsInSubject = getSubjectTopicCount(subjectId);
          
          // Safety Check (Division by Zero)
          if (!totalTopicsInSubject || totalTopicsInSubject === 0) {
            console.error("No topics found for subject:", subjectId);
            return;
          }

          const progressQuery = query(
            collection(db, 'users', user.uid, 'learningProgress'), 
            where('subjectId', '==', subjectId)
          );
          
          getDocs(progressQuery).then((snapshot) => {
            let totalMasterySum = 0;
            
            // Collect existing mastery points from other topics
            snapshot.forEach((doc) => {
              // Exclude the current topic if it's already in the query result to avoid double counting
              if (doc.id !== p.topic) {
                totalMasterySum += (doc.data().masteryScore || 0);
              }
            });

            // Add the new mastery percentage for the current topic
            totalMasterySum += percentage;
            
            // Universal Formula: Average of all topic masteries in the subject
            const overallSubjectMastery = Math.round(totalMasterySum / totalTopicsInSubject);
            
            // Update the ActiveSubject document to trigger real-time UI updates
            const activeSubjectRef = doc(db, 'users', user.uid, 'activeSubjects', subjectId);
            setDocumentNonBlocking(activeSubjectRef, {
              progressTracker: overallSubjectMastery,
              lastAccessed: new Date().toISOString()
            }, { merge: true });
          });
        } else {
          // Below threshold — streak NOT updated
          toast({
            variant: "destructive",
            title: "Keep Practicing",
            description: `Score: ${percentage}%. You need 75% to master this topic and update your streak.`,
          });
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 space-y-6 bg-background">
        <BrainCircuit className="h-16 w-16 text-primary animate-pulse" />
        <div className="w-full max-w-3xl space-y-4">
          <Skeleton className="h-8 w-1/3 mx-auto" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-dashed shadow-none">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {isGenerating ? (
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
              ) : (
                <Sparkles className="h-12 w-12 text-primary animate-pulse" />
              )}
            </div>
            <CardTitle className="text-2xl font-headline">Generate Quiz?</CardTitle>
            <CardDescription className="text-lg">
              {isGenerating 
                ? "Our AI tutor is analyzing the syllabus and crafting unique questions for you..." 
                : `We don't have a pre-made quiz for ${p.topic.split('-').join(' ')}. Would you like our AI tutor to generate one for you?`}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-col gap-3">
            <Button 
              className="w-full font-headline h-12 gap-2" 
              onClick={handleGenerateQuiz}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Crafting Questions...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate AI Quiz
                </>
              )}
            </Button>
            <Button variant="ghost" onClick={() => router.back()} disabled={isGenerating}>Go Back</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-xl text-center p-8 shadow-xl border-t-8 border-primary">
          <CardHeader>
             <div className="flex justify-center mb-6">
                <div className="p-4 rounded-full bg-primary/10">
                   <Trophy className="h-16 w-16 text-primary" />
                </div>
             </div>
             <CardTitle className="text-3xl font-headline font-bold">Quiz Completed!</CardTitle>
             <CardDescription className="text-lg">Great effort on {p.topic.split('-').join(' ')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="text-6xl font-headline font-bold text-primary">{percentage}%</div>
             <p className="text-muted-foreground">You got {score} out of {questions.length} questions correct.</p>
             
             {percentage >= 75 ? (
               <div className="p-4 bg-green-50 text-green-700 rounded-xl border border-green-100 font-bold flex items-center justify-center gap-2 animate-in zoom-in-95 duration-500">
                 <CheckCircle2 className="h-5 w-5" /> Mastery Goal Achieved!
               </div>
             ) : (
               <div className="p-4 bg-muted text-muted-foreground rounded-xl border border-dashed font-medium flex items-center justify-center gap-2">
                 Score 75% or higher to increase your Mastery level.
               </div>
             )}

             <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
               <Button variant="outline" onClick={() => {
                 setFinished(false);
                 setScore(0);
                 setCurrentQuestion(0);
                 setSelectedAnswer(null);
                 setIsAnswered(false);
               }} className="font-headline h-11 px-8">
                 <RefreshCcw className="mr-2 h-4 w-4" /> Retake Quiz
               </Button>
               <Button onClick={() => router.push('/dashboard')} className="font-headline h-11 px-8">
                 Go to Dashboard
               </Button>
             </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="font-medium text-muted-foreground">
             <ArrowLeft className="mr-2 h-4 w-4" /> Exit Quiz
          </Button>
        </header>
        <main className="flex-1 p-4 md:p-8 flex items-center justify-center">
          <Card className="w-full max-w-3xl shadow-lg border-2 border-primary/5">
            <CardHeader className="space-y-4">
              <div className="flex justify-between items-center text-sm font-medium text-muted-foreground uppercase tracking-widest">
                <span>Question {currentQuestion + 1} of {questions.length}</span>
                <Badge variant="secondary" className="font-bold">
                  {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
                </Badge>
              </div>
              <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
              <CardTitle className="text-2xl font-headline leading-tight pt-2">{question.questionText}</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {question.options && question.options.length > 0 ? (
                <RadioGroup 
                  value={selectedAnswer || ""} 
                  onValueChange={setSelectedAnswer}
                  className="space-y-3"
                  disabled={isAnswered}
                >
                  {question.options.map((option: string, idx: number) => {
                    const isCorrect = isAnswered && option === question.correctAnswer;
                    const isWrong = isAnswered && selectedAnswer === option && option !== question.correctAnswer;
                    
                    return (
                      <div key={idx} className="relative">
                        <RadioGroupItem value={option} id={`opt-${idx}`} className="sr-only" />
                        <Label
                          htmlFor={`opt-${idx}`}
                          className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                            selectedAnswer === option ? "border-primary bg-primary/5" : "border-muted hover:border-primary/20"
                          } ${isCorrect ? "border-green-500 bg-green-50 text-green-900" : ""} ${isWrong ? "border-red-500 bg-red-50 text-red-900" : ""}`}
                        >
                          <span className="font-medium text-lg">{option}</span>
                          {isCorrect && <CheckCircle2 className="h-6 w-6 text-green-600" />}
                          {isWrong && <XCircle className="h-6 w-6 text-red-600" />}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              ) : (
                <div className="space-y-4">
                   <textarea 
                    className="w-full p-5 rounded-2xl border-2 focus:border-primary outline-none transition-all min-h-[150px] text-lg bg-background"
                    placeholder="Type your answer here..."
                    value={selectedAnswer || ""}
                    onChange={(e) => setSelectedAnswer(e.target.value)}
                    disabled={isAnswered}
                   />
                </div>
              )}

              {isAnswered && (
                <div className="mt-8 p-6 rounded-2xl bg-primary/5 border-2 border-primary/10 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <BrainCircuit className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-bold text-primary text-lg">Expert Explanation</span>
                  </div>
                  <p className="text-foreground leading-relaxed italic">
                    {question.explanation}
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="justify-end gap-3 border-t p-6 bg-muted/5 mt-4">
              {!isAnswered ? (
                <Button onClick={() => setIsAnswered(true)} disabled={!selectedAnswer} size="lg" className="px-12 font-headline h-12 shadow-md">Check Answer</Button>
              ) : (
                <Button onClick={handleNext} size="lg" className="px-12 font-headline h-12 shadow-md animate-in zoom-in-95">
                  {currentQuestion < questions.length - 1 ? "Next Question" : "Finish Quiz"}
                </Button>
              )}
            </CardFooter>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
