"use client";

import { use, useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Loader2,
  ShieldCheck,
  ShieldAlert,
  Timer,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trophy,
  RotateCcw,
  Terminal,
  Eye,
  EyeOff,
  Keyboard,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { findTopicDetails, FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';
import { generateContextFillers, type GenerateContextFillersOutput } from '@/ai/flows/generate-context-fillers';
import { useUser, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { updateStreakOnQuizComplete } from '@/firebase/firestore/streak-logic';

export default function ContextFillersPageWrapper(props: { params: Promise<{ topicId: string }> }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#0a0e17]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
      </div>
    }>
      <ContextFillersGame {...props} />
    </Suspense>
  );
}

type GamePhase = 'lobby' | 'loading' | 'playing' | 'review' | 'cheating';

interface ExerciseResult {
  userAnswer: string;
  isCorrect: boolean;
  hintUsed: boolean;
}

function ContextFillersGame({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = use(params);
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();

  // Game state
  const [phase, setPhase] = useState<GamePhase>('lobby');
  const [exercises, setExercises] = useState<GenerateContextFillersOutput['exercises']>([]);
  const [topicName, setTopicName] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, ExerciseResult>>({});
  const [hintsUsed, setHintsUsed] = useState<Set<string>>(new Set());
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);

  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Resolve topic details
  useEffect(() => {
    const details = findTopicDetails(topicId);
    if (details) {
      setTopicName(details.topic.name);
    } else {
      setTopicName(topicId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
    }
  }, [topicId]);

  // Timer logic
  useEffect(() => {
    if (phase === 'playing' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleSubmitAll();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [phase, timeLeft > 0]);

  // Anti-cheat: Tab switching detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && phase === 'playing') {
        setTabSwitchCount(prev => {
          const next = prev + 1;
          if (next >= 3) {
            setPhase('cheating');
            toast({
              variant: 'destructive',
              title: 'Session Terminated',
              description: 'Multiple tab switches detected. Your session has been ended.',
            });
          } else {
            toast({
              variant: 'destructive',
              title: `Warning ${next}/3`,
              description: 'Tab switching detected. Your session will be terminated after 3 warnings.',
            });
          }
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [phase]);

  // Anti-cheat: Disable right-click & copy during play
  useEffect(() => {
    const prevent = (e: Event) => e.preventDefault();
    if (phase === 'playing') {
      document.addEventListener('contextmenu', prevent);
      document.addEventListener('copy', prevent);
      document.addEventListener('paste', prevent);
    }
    return () => {
      document.removeEventListener('contextmenu', prevent);
      document.removeEventListener('copy', prevent);
      document.removeEventListener('paste', prevent);
    };
  }, [phase]);

  // Fullscreen exit detection
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && phase === 'playing') {
        toast({
          variant: 'destructive',
          title: 'Fullscreen Exited',
          description: 'Re-entering fullscreen is recommended for the best experience.',
        });
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [phase]);

  const handleStartGame = async () => {
    setPhase('loading');

    // Request fullscreen
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Continue even if fullscreen is denied
    }

    const details = findTopicDetails(topicId);
    const content = details?.topic?.content || (details?.topic as any)?.explanation || 'Standard academic knowledge.';

    const result = await generateContextFillers({
      topicName: details?.topic?.name || topicName,
      topicContent: content,
    });

    if (result.error || !result.data) {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: result.error || 'Could not generate exercises. Please try again.',
      });
      setPhase('lobby');
      if (document.fullscreenElement) document.exitFullscreen();
      return;
    }

    setExercises(result.data.exercises);
    // 45 seconds per exercise
    const time = result.data.exercises.length * 45;
    setTimeLeft(time);
    setTotalTime(time);
    setCurrentIndex(0);
    setUserAnswers({});
    setResults({});
    setHintsUsed(new Set());
    setTabSwitchCount(0);
    setPhase('playing');
  };

  const handleAnswerChange = (exerciseId: string, value: string) => {
    setUserAnswers(prev => ({ ...prev, [exerciseId]: value }));
  };

  const handleUseHint = (exerciseId: string) => {
    setHintsUsed(prev => new Set(prev).add(exerciseId));
    setShowHint(true);
  };

  const handleCheckAnswer = (exercise: typeof exercises[0]) => {
    const userAnswer = (userAnswers[exercise.id] || '').trim();
    const isCorrect = exercise.correctAnswers.some(
      ans => ans.toLowerCase() === userAnswer.toLowerCase()
    );
    setResults(prev => ({
      ...prev,
      [exercise.id]: {
        userAnswer,
        isCorrect,
        hintUsed: hintsUsed.has(exercise.id),
      },
    }));
  };

  const handleNext = () => {
    setShowHint(false);
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(prev => prev + 1);
      // Focus next input after render
      setTimeout(() => {
        const nextEx = exercises[currentIndex + 1];
        if (nextEx) inputRefs.current[nextEx.id]?.focus();
      }, 100);
    }
  };

  const handleSubmitAll = useCallback(() => {
    // Check all unanswered exercises
    exercises.forEach(ex => {
      if (!results[ex.id]) {
        const userAnswer = (userAnswers[ex.id] || '').trim();
        const isCorrect = ex.correctAnswers.some(
          ans => ans.toLowerCase() === userAnswer.toLowerCase()
        );
        setResults(prev => ({
          ...prev,
          [ex.id]: { userAnswer, isCorrect, hintUsed: hintsUsed.has(ex.id) },
        }));
      }
    });

    if (timerRef.current) clearInterval(timerRef.current);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setPhase('review');
  }, [exercises, results, userAnswers, hintsUsed]);

  const handleFinish = () => {
    // Calculate score
    const correctCount = Object.values(results).filter(r => r.isCorrect).length;
    const hintPenalty = Object.values(results).filter(r => r.hintUsed).length;
    const rawScore = Math.round((correctCount / exercises.length) * 100);
    const finalScore = Math.max(0, rawScore - (hintPenalty * 5)); // -5% per hint used

    // Save to Firestore
    if (user && db && finalScore >= 50) {
      const details = findTopicDetails(topicId);
      const subjectId = details?.subjectId;
      if (subjectId) {
        const subject = FINALIZED_2ND_YEAR_CURRICULUM.find(s => s.id === subjectId);
        const progressRef = doc(db, 'users', user.uid, 'learningProgress', topicId);
        setDocumentNonBlocking(progressRef, {
          id: topicId,
          userId: user.uid,
          topicId,
          topicName: details?.topic?.name || topicName,
          subjectId,
          subjectName: subject?.name || '',
          masteryScore: finalScore,
          lastAttemptDate: new Date().toISOString(),
          gameType: 'context_fillers',
          tabSwitchWarnings: tabSwitchCount,
        }, { merge: true });
        
        // Update Learning Streak
        updateStreakOnQuizComplete(user.uid).catch(console.error);
      }
    }

    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    router.push('/games');
  };

  const handleRetry = () => {
    setPhase('lobby');
    setExercises([]);
    setUserAnswers({});
    setResults({});
    setHintsUsed(new Set());
    setShowHint(false);
    setTabSwitchCount(0);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const correctCount = Object.values(results).filter(r => r.isCorrect).length;
  const score = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;

  // ─────── CHEATING SCREEN ───────
  if (phase === 'cheating') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0e17] text-red-400 p-8 select-none">
        <ShieldAlert className="h-24 w-24 mb-6 animate-pulse" />
        <h1 className="text-4xl font-bold font-mono mb-4">SESSION TERMINATED</h1>
        <p className="text-red-300/60 text-lg mb-2 font-mono">Multiple tab switches detected.</p>
        <p className="text-red-300/40 text-sm font-mono mb-8">This incident has been recorded.</p>
        <Button
          variant="outline"
          onClick={() => router.push('/games')}
          className="border-red-500/30 text-red-400 hover:bg-red-500/10 font-mono"
        >
          Return to Games
        </Button>
      </div>
    );
  }

  // ─────── LOBBY SCREEN ───────
  if (phase === 'lobby') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0e17] text-slate-100 p-8 select-none">
        <div className="max-w-lg w-full space-y-8 text-center">
          {/* Animated Terminal Icon */}
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-xl animate-pulse" />
            <div className="relative flex items-center justify-center w-full h-full bg-[#111827] border-2 border-emerald-500/30 rounded-2xl">
              <Terminal className="h-12 w-12 text-emerald-400" />
            </div>
          </div>

          <div className="space-y-3">
            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-xs px-3 py-1">
              SECURE MODE
            </Badge>
            <h1 className="text-3xl font-bold font-mono tracking-tight">Context Fillers</h1>
            <p className="text-slate-400 font-mono text-sm">{topicName}</p>
          </div>

          <div className="bg-[#111827] border border-slate-700/50 rounded-xl p-6 text-left space-y-4">
            <div className="text-xs text-emerald-400 font-mono uppercase tracking-widest mb-3">// pre-session briefing</div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <span className="font-mono">The test opens in <span className="text-emerald-400">fullscreen mode</span>.</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <Eye className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <span className="font-mono">Switching tabs triggers a <span className="text-amber-400">warning</span>. 3 warnings = session terminated.</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <Timer className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
              <span className="font-mono">You get <span className="text-sky-400">45 seconds</span> per question.</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <Keyboard className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" />
              <span className="font-mono">Use <span className="text-violet-400">Enter</span> to check answer, <span className="text-violet-400">Tab</span> to skip.</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              onClick={handleStartGame}
              size="lg"
              className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-lg tracking-wider shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.5)] transition-all"
            >
              <ShieldCheck className="mr-3 h-5 w-5" />
              ENTER SECURE MODE
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.push('/games')}
              className="text-slate-500 hover:text-slate-300 font-mono text-sm"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Games
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─────── LOADING SCREEN ───────
  if (phase === 'loading') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0e17] text-slate-100 select-none">
        <div className="space-y-6 text-center">
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-xl animate-pulse" />
            <div className="relative flex items-center justify-center w-full h-full">
              <Sparkles className="h-10 w-10 text-emerald-400 animate-spin" />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-emerald-400 font-mono text-sm animate-pulse">
              {'>'} Generating exercises...
            </p>
            <p className="text-slate-500 font-mono text-xs">
              AI is analyzing "{topicName}" and crafting questions
            </p>
          </div>
          <div className="flex justify-center gap-1">
            {[0, 1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─────── REVIEW SCREEN ───────
  if (phase === 'review') {
    const hintPenaltyCount = Object.values(results).filter(r => r.hintUsed).length;
    const adjustedScore = Math.max(0, score - (hintPenaltyCount * 5));

    return (
      <div className="min-h-screen bg-[#0a0e17] text-slate-100 p-4 md:p-8 select-none">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Score Header */}
          <div className="text-center space-y-4 py-8">
            <Trophy className={`h-16 w-16 mx-auto ${adjustedScore >= 75 ? 'text-amber-400' : adjustedScore >= 50 ? 'text-slate-400' : 'text-red-400'}`} />
            <h1 className="text-4xl font-mono font-bold">
              {adjustedScore >= 75 ? 'EXCELLENT' : adjustedScore >= 50 ? 'GOOD EFFORT' : 'KEEP PRACTICING'}
            </h1>
            <div className="text-6xl font-mono font-bold text-emerald-400">{adjustedScore}%</div>
            <div className="flex justify-center gap-6 text-sm font-mono text-slate-400">
              <span>{correctCount}/{exercises.length} correct</span>
              {hintPenaltyCount > 0 && (
                <span className="text-amber-400">-{hintPenaltyCount * 5}% hint penalty</span>
              )}
              {tabSwitchCount > 0 && (
                <span className="text-red-400">{tabSwitchCount} tab warnings</span>
              )}
            </div>
          </div>

          {/* Review Cards */}
          <div className="space-y-4">
            <div className="text-xs text-emerald-400 font-mono uppercase tracking-widest">// detailed review</div>
            {exercises.map((ex, i) => {
              const result = results[ex.id];
              return (
                <div
                  key={ex.id}
                  className={`bg-[#111827] border rounded-xl p-6 space-y-3 ${
                    result?.isCorrect
                      ? 'border-emerald-500/30'
                      : 'border-red-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-500">Q{i + 1}</span>
                    {result?.isCorrect ? (
                      <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-xs">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> CORRECT
                      </Badge>
                    ) : (
                      <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-mono text-xs">
                        <XCircle className="h-3 w-3 mr-1" /> INCORRECT
                      </Badge>
                    )}
                  </div>
                  <p className="font-mono text-sm text-slate-300 leading-relaxed">{ex.sentenceWithBlanks}</p>
                  <div className="flex flex-wrap gap-4 text-sm font-mono">
                    <span className="text-slate-400">
                      Your answer: <span className={result?.isCorrect ? 'text-emerald-400' : 'text-red-400'}>
                        {result?.userAnswer || '(empty)'}
                      </span>
                    </span>
                    {!result?.isCorrect && (
                      <span className="text-slate-400">
                        Correct: <span className="text-emerald-400">{ex.correctAnswers[0]}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-mono leading-relaxed border-t border-slate-700/50 pt-3 mt-3">
                    💡 {ex.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 pb-8">
            <Button
              onClick={handleRetry}
              variant="outline"
              className="flex-1 h-12 border-slate-700 text-slate-300 hover:bg-slate-800 font-mono"
            >
              <RotateCcw className="mr-2 h-4 w-4" /> Retry Challenge
            </Button>
            <Button
              onClick={handleFinish}
              className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 font-mono"
            >
              Save & Return <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─────── PLAYING SCREEN ───────
  const currentExercise = exercises[currentIndex];
  const isCurrentAnswered = !!results[currentExercise?.id];
  const currentResult = results[currentExercise?.id];
  const timePercent = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
  const isTimeLow = timeLeft <= 30;

  return (
    <div className="min-h-screen bg-[#0a0e17] text-slate-100 flex flex-col select-none">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 bg-[#0a0e17]/95 backdrop-blur-md border-b border-slate-800">
        <Progress
          value={((currentIndex + (isCurrentAnswered ? 1 : 0)) / exercises.length) * 100}
          className="h-1 rounded-none [&>div]:bg-emerald-500"
        />
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Badge className="bg-[#111827] text-emerald-400 border border-emerald-500/20 font-mono text-xs">
              <ShieldCheck className="h-3 w-3 mr-1" /> SECURE
            </Badge>
            <span className="text-xs font-mono text-slate-500 hidden sm:block">
              {topicName}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {tabSwitchCount > 0 && (
              <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-mono text-xs">
                <EyeOff className="h-3 w-3 mr-1" /> {tabSwitchCount}/3
              </Badge>
            )}
            <span className="font-mono text-sm text-slate-400">
              {currentIndex + 1}/{exercises.length}
            </span>
            <div className={`flex items-center gap-2 font-mono text-sm px-3 py-1 rounded-lg ${
              isTimeLow
                ? 'bg-red-500/10 text-red-400 animate-pulse'
                : 'bg-[#111827] text-sky-400'
            }`}>
              <Timer className="h-3.5 w-3.5" />
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-2xl space-y-8">

          {/* Exercise Card */}
          <Card className="bg-[#111827] border-slate-700/50 shadow-2xl shadow-emerald-500/5 rounded-2xl overflow-hidden">
            <div className="bg-slate-800/50 border-b border-slate-700/50 px-6 py-3 flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
              </div>
              <span className="text-xs font-mono text-slate-500">exercise_{currentIndex + 1}.txt</span>
            </div>
            <CardContent className="p-8 space-y-8">
              {/* Sentence with blank */}
              <div className="font-mono text-lg text-slate-200 leading-relaxed">
                {renderSentenceWithBlanks(
                  currentExercise.sentenceWithBlanks,
                  currentExercise.id,
                  userAnswers[currentExercise.id] || '',
                  (val) => handleAnswerChange(currentExercise.id, val),
                  isCurrentAnswered,
                  currentResult,
                  (el) => { inputRefs.current[currentExercise.id] = el; },
                  () => {
                    if (!isCurrentAnswered) handleCheckAnswer(currentExercise);
                  }
                )}
              </div>

              {/* Hint Section */}
              {!isCurrentAnswered && (
                <div className="flex items-center gap-3">
                  {!showHint || !hintsUsed.has(currentExercise.id) ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-amber-400/60 hover:text-amber-400 hover:bg-amber-500/10 font-mono text-xs gap-2"
                      onClick={() => handleUseHint(currentExercise.id)}
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      Use Hint (-5% penalty)
                    </Button>
                  ) : (
                    <div className="text-amber-400/80 font-mono text-sm bg-amber-500/5 border border-amber-500/10 rounded-lg px-4 py-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-400" />
                      {currentExercise.hint}
                    </div>
                  )}
                </div>
              )}

              {/* Result feedback */}
              {isCurrentAnswered && (
                <div className={`rounded-xl p-4 border font-mono text-sm ${
                  currentResult?.isCorrect
                    ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300'
                    : 'bg-red-500/5 border-red-500/20 text-red-300'
                }`}>
                  {currentResult?.isCorrect ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      <span>Correct! {currentExercise.explanation}</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <XCircle className="h-5 w-5 text-red-400" />
                        <span>
                          Incorrect. The answer is <span className="text-emerald-400 font-bold">{currentExercise.correctAnswers[0]}</span>
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs">{currentExercise.explanation}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            {!isCurrentAnswered ? (
              <Button
                onClick={() => handleCheckAnswer(currentExercise)}
                disabled={!userAnswers[currentExercise.id]?.trim()}
                className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 font-mono tracking-wider disabled:bg-slate-800 disabled:text-slate-600"
              >
                CHECK ANSWER
              </Button>
            ) : currentIndex < exercises.length - 1 ? (
              <Button
                onClick={handleNext}
                className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 font-mono tracking-wider"
              >
                NEXT <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmitAll}
                className="flex-1 h-12 bg-amber-600 hover:bg-amber-500 font-mono tracking-wider"
              >
                FINISH CHALLENGE <Trophy className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Quick Score */}
          <div className="flex justify-center gap-2">
            {exercises.map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full transition-all ${
                  results[exercises[i].id]?.isCorrect
                    ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                    : results[exercises[i].id]
                    ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'
                    : i === currentIndex
                    ? 'bg-slate-400 scale-125'
                    : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders a sentence with blanks, replacing _____ with Input components.
 */
function renderSentenceWithBlanks(
  sentence: string,
  exerciseId: string,
  value: string,
  onChange: (val: string) => void,
  isAnswered: boolean,
  result: ExerciseResult | undefined,
  inputRef: (el: HTMLInputElement | null) => void,
  onSubmit: () => void,
) {
  const parts = sentence.split('_____');

  if (parts.length <= 1) {
    // No blanks found, try alternate pattern
    const altParts = sentence.split(/_{3,}/);
    if (altParts.length <= 1) return <span>{sentence}</span>;
    return renderParts(altParts, exerciseId, value, onChange, isAnswered, result, inputRef, onSubmit);
  }

  return renderParts(parts, exerciseId, value, onChange, isAnswered, result, inputRef, onSubmit);
}

function renderParts(
  parts: string[],
  exerciseId: string,
  value: string,
  onChange: (val: string) => void,
  isAnswered: boolean,
  result: ExerciseResult | undefined,
  inputRef: (el: HTMLInputElement | null) => void,
  onSubmit: () => void,
) {
  return (
    <span>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <span className="inline-block mx-1 align-baseline">
              <input
                ref={i === 0 ? inputRef : undefined}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSubmit();
                }}
                disabled={isAnswered}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className={`inline-block w-40 sm:w-48 px-3 py-1 font-mono text-center rounded-lg border-2 bg-transparent outline-none transition-all ${
                  !isAnswered
                    ? 'border-emerald-500/40 text-emerald-300 focus:border-emerald-400 focus:shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                    : result?.isCorrect
                    ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                    : 'border-red-500 text-red-400 bg-red-500/5'
                }`}
                placeholder={isAnswered ? '' : '···'}
              />
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
