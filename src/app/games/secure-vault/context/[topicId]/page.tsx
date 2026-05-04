"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { MANUAL_TOPIC_DATA } from "@/lib/provided-questions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MonitorPlay, ArrowRight, CheckCircle2, XCircle, Trophy, RotateCcw } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { SecureWrapper } from "@/components/games/SecureWrapper";
import { useUser } from "@/firebase";
import { syncGameResult } from "@/firebase/firestore/sync-stats";
import { updateStreakOnQuizComplete } from "@/firebase/firestore/streak-logic";

export default function ContextFillerGame({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = use(params);
  const router = useRouter();
  const { user } = useUser();
  
  const [isStarted, setIsStarted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [results, setResults] = useState<{ correct: number; total: number; details: any[] } | null>(null);
  
  const questions = MANUAL_TOPIC_DATA[topicId] || [
    {
      id: "fallback-1",
      sentence: "This is a fallback question, the answer is ________.",
      answer: "fallback",
      hint: "Type fallback."
    }
  ];

  const enterSecureMode = async () => {
    try {
      await document.documentElement.requestFullscreen();
      setIsStarted(true);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Fullscreen Required",
        description: "You must allow fullscreen to take this test."
      });
    }
  };

  const handleViolation = () => {
    console.error("Security Breach Detected");
    window.location.href = "/dashboard?error=security_violation";
  };

  const handleInputChange = (id: string, value: string) => {
    setUserAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = () => {
    let correctCount = 0;
    const details = questions.map((q) => {
      const isCorrect = userAnswers[q.id]?.toLowerCase().trim() === q.answer.toLowerCase().trim();
      if (isCorrect) correctCount++;
      return { ...q, isCorrect, provided: userAnswers[q.id] };
    });

    const finalScore = Math.round((correctCount / questions.length) * 100);

    if (user) {
      syncGameResult(user.uid, topicId, finalScore, 'recall');
      updateStreakOnQuizComplete(user.uid).catch(console.error);
      toast({
        title: "Progress Synced!",
        description: `Your mastery of ${topicId} is now ${finalScore}%.`,
      });
    }

    setResults({ correct: correctCount, total: questions.length, details });
    setIsSubmitted(true);
    
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    
    window.scrollTo(0, 0);
  };

  // RESULTS VIEW
  if (isSubmitted && results) {
    const percentage = Math.round((results.correct / results.total) * 100);
    
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4">
        <div className="max-w-3xl w-full mx-auto py-12 px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center space-y-4 mb-10">
            <div className="inline-flex p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-2 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Trophy className="w-12 h-12 text-emerald-400" />
            </div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">Mission Complete</h1>
            <p className="text-slate-400 font-mono">Assessment for <span className="text-emerald-400 font-bold">{topicId}</span> finalized.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center shadow-lg">
              <span className="text-sm text-slate-500 uppercase tracking-widest mb-2 font-mono">Accuracy</span>
              <span className={`text-5xl font-black ${percentage >= 75 ? 'text-emerald-400' : percentage >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{percentage}%</span>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg">
              <span className="text-sm text-slate-500 uppercase tracking-widest block mb-4 font-mono">Score Breakdown</span>
              <div className="flex justify-between text-lg mb-2 font-mono">
                <span className="font-bold">{results.correct} / {results.total} <span className="text-slate-400 font-medium">Correct</span></span>
              </div>
              <Progress value={percentage} className={`h-3 ${percentage >= 75 ? '[&>div]:bg-emerald-400' : percentage >= 50 ? '[&>div]:bg-amber-400' : '[&>div]:bg-red-400'}`} />
            </div>
          </div>

          <div className="space-y-4 mb-10">
            <h3 className="text-xl font-bold border-l-4 border-emerald-500 pl-4 font-headline tracking-wide">Review Session</h3>
            {results.details.map((item) => (
              <div key={item.id} className={`p-6 rounded-xl border font-mono ${item.isCorrect ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                <div className="flex items-start gap-4">
                  {item.isCorrect ? <CheckCircle2 className="text-emerald-500 shrink-0 h-6 w-6 mt-0.5" /> : <XCircle className="text-red-500 shrink-0 h-6 w-6 mt-0.5" />}
                  <div>
                    <p className="text-slate-300 mb-3 leading-relaxed">
                      {item.sentence.split("________").map((part: string, i: number, arr: string[]) => (
                        <span key={i}>
                          {part}
                          {i < arr.length - 1 && (
                            <span className={`px-2 py-0.5 rounded mx-1 font-bold ${item.isCorrect ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300 line-through'}`}>
                              {item.provided || "???"}
                            </span>
                          )}
                        </span>
                      ))}
                    </p>
                    {!item.isCorrect && (
                      <p className="text-sm text-red-400 bg-red-500/10 p-2 rounded block mt-2 border border-red-500/20">
                        Expected: <span className="font-bold tracking-widest">{item.answer}</span>
                      </p>
                    )}
                    <p className="text-xs text-slate-500 mt-3 italic border-t border-slate-800 pt-2">Hint: {item.hint}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pb-12">
            <Button className="flex-1 h-14 text-lg font-mono tracking-wider bg-slate-800 hover:bg-slate-700 text-white" onClick={() => window.location.reload()}>
              <RotateCcw className="mr-2 w-5 h-5" /> Retry Challenge
            </Button>
            <Button className="flex-1 h-14 text-lg font-mono tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all" onClick={() => window.location.href='/dashboard'}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // LOBBY VIEW
  if (!isStarted) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 select-none">
        <div className="max-w-md text-center space-y-6 animate-in zoom-in-95 duration-300">
          <MonitorPlay size={48} className="mx-auto text-emerald-400" />
          <h1 className="text-3xl font-headline font-bold">Secure Assessment</h1>
          <Alert variant="destructive" className="border-red-500/50 bg-red-500/10 text-red-200 text-left">
            <AlertDescription className="text-sm font-mono leading-relaxed">
              This test requires <strong className="text-red-400">Fullscreen Mode</strong>. Exiting fullscreen or using developer tools will result in an immediate failure.
            </AlertDescription>
          </Alert>
          <div className="space-y-3 pt-4">
            <Button size="lg" className="w-full text-lg h-14 font-mono tracking-wider bg-emerald-600 hover:bg-emerald-500 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] text-white" onClick={enterSecureMode}>
              Lock Screen & Start
            </Button>
            <Button variant="ghost" className="w-full font-mono text-slate-400 hover:text-slate-200" onClick={() => router.push('/games')}>Cancel</Button>
          </div>
        </div>
      </div>
    );
  }

  // GAME VIEW
  return (
    <SecureWrapper onViolation={handleViolation} isFinished={isSubmitted}>
      <div className="w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center py-10">
        <div className="w-full max-w-3xl space-y-12 animate-in fade-in duration-500">
          <header className="flex justify-between items-center border-b border-slate-800 pb-6 sticky top-0 bg-slate-950/80 backdrop-blur-sm z-10 pt-4">
            <h2 className="text-xl font-mono text-emerald-400 font-bold tracking-widest flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              LIVE_SECURE_SESSION
            </h2>
            <div className="px-4 py-1.5 bg-red-500/10 border border-red-500/50 rounded-full text-xs font-mono tracking-widest text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              DO NOT EXIT FULLSCREEN
            </div>
          </header>

          <div className="space-y-8 pb-32">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl shadow-2xl hover:border-slate-700 transition-colors">
                <p className="text-lg leading-loose font-mono text-slate-300">
                  <span className="text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded inline-block mr-4 font-bold">{idx + 1}.</span>
                  {q.sentence.split("________").map((part, i, arr) => (
                    <span key={i}>
                      {part}
                      {i < arr.length - 1 && (
                        <input
                          type="text"
                          placeholder="???"
                          className="mx-2 bg-slate-950/50 border-b-2 border-slate-700 focus:border-emerald-400 focus:bg-emerald-400/5 rounded-t px-4 py-1 w-40 text-center text-emerald-400 placeholder:text-slate-700 transition-all font-mono outline-none shadow-inner"
                          autoComplete="off"
                          spellCheck={false}
                          onPaste={(e) => e.preventDefault()}
                          value={userAnswers[q.id] || ""}
                          onChange={(e) => handleInputChange(q.id, e.target.value)}
                        />
                      )}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>

          <div className="fixed bottom-0 left-0 right-0 bg-slate-950/90 border-t border-slate-800 p-4 backdrop-blur-md">
            <div className="max-w-3xl mx-auto">
              <Button 
                className="w-full h-16 text-xl font-mono tracking-widest bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.3)] transition-all" 
                onClick={handleSubmit}
              >
                SUBMIT TEST <ArrowRight className="ml-3 h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </SecureWrapper>
  );
}
