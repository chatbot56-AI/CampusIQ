"use client";

import { use, useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { CONCEPT_MATCHER_DB } from "@/lib/provided-questions";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, RotateCcw, MonitorPlay, ShieldAlert, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "@/hooks/use-toast";
import { SecureWrapper } from "@/components/games/SecureWrapper";
import { useUser } from "@/firebase";
import { syncGameResult } from "@/firebase/firestore/sync-stats";

export default function ConceptMatcherPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = use(params);
  const router = useRouter();
  const { user } = useUser();

  const [isStarted, setIsStarted] = useState(false);
  const [selectedConcept, setSelectedConcept] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({}); // conceptId -> definitionId
  const [isFinished, setIsFinished] = useState(false);
  
  // Timer for results
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const rawData = CONCEPT_MATCHER_DB[topicId] || [
    { id: "fallback-c1", concept: "Fallback Concept", definition: "A placeholder definition since no topic data was found." },
    { id: "fallback-c2", concept: "Fallback Match", definition: "Connect me with Fallback Match." }
  ];

  // Shuffle logic for anti-cheat (doesn't change on re-render)
  const shuffledConcepts = useMemo(() => [...rawData].sort(() => Math.random() - 0.5), [rawData]);
  const shuffledDefinitions = useMemo(() => [...rawData].sort(() => Math.random() - 0.5), [rawData]);

  const enterSecureMode = async () => {
    try {
      await document.documentElement.requestFullscreen();
      setIsStarted(true);
      setStartTime(Date.now());
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Fullscreen Required",
        description: "You must allow fullscreen to play this game."
      });
    }
  };

  const handleViolation = () => {
    console.error("Security Breach Detected");
    window.location.href = "/dashboard?error=security_violation";
  };

  // Timer logic
  useEffect(() => {
    if (isStarted && !isFinished) {
      timerRef.current = setInterval(() => {
        if (startTime) {
          setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
        }
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isFinished, startTime]);

  const handlePairing = (conceptId: string, defId: string) => {
    if (conceptId === defId) {
      const newMatches = { ...matches, [conceptId]: defId };
      setMatches(newMatches);
      
      // Check if finished
      if (Object.keys(newMatches).length === rawData.length) {
        if (user) {
          syncGameResult(user.uid, topicId, 100, 'recall');
          toast({
            title: "Progress Synced!",
            description: `Your mastery of ${topicId} is now 100%.`,
          });
        }
        setIsFinished(true);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        window.scrollTo(0, 0);
      }
    } else {
      // Visual feedback for wrong match
      toast({
        variant: "destructive",
        title: "Incorrect Match",
        description: "That definition does not match the chosen concept.",
        duration: 1500,
      });
    }
    setSelectedConcept(null);
  };

  // RESULTS VIEW
  if (isFinished) {
    const timeFormatted = `${Math.floor(elapsedTime / 60)}m ${elapsedTime % 60}s`;

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4">
        <div className="max-w-3xl w-full mx-auto py-12 px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center space-y-4 mb-10">
            <div className="inline-flex p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-2 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Trophy className="w-12 h-12 text-emerald-400" />
            </div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">Mission Complete</h1>
            <p className="text-slate-400 font-mono">You have successfully mapped the architecture of <span className="text-emerald-400 font-bold">{topicId}</span>.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center shadow-lg">
              <span className="text-sm text-slate-500 uppercase tracking-widest mb-2 font-mono">Mastery Score</span>
              <span className="text-5xl font-black text-emerald-400">100%</span>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center shadow-lg">
              <span className="text-sm text-slate-500 uppercase tracking-widest block mb-4 font-mono">Time Taken</span>
              <span className="text-4xl font-bold font-mono text-cyan-400">{timeFormatted}</span>
            </div>
          </div>

          <div className="space-y-4 mb-10">
            <h3 className="text-xl font-bold border-l-4 border-emerald-500 pl-4 font-headline tracking-wide">Review Concepts</h3>
            {rawData.map((item) => (
              <div key={item.id} className="p-4 rounded-xl border bg-emerald-500/5 border-emerald-500/20 font-mono">
                <div className="flex items-start gap-4">
                  <CheckCircle className="text-emerald-500 shrink-0 h-6 w-6 mt-1" />
                  <div>
                    <p className="font-bold text-emerald-400 text-lg">{item.concept}</p>
                    <p className="text-slate-300 mt-1 text-sm">{item.definition}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pb-12">
            <Button className="flex-1 h-14 text-lg font-mono tracking-wider bg-slate-800 hover:bg-slate-700 text-white" onClick={() => window.location.reload()}>
              <RotateCcw className="mr-2 w-5 h-5" /> Play Again
            </Button>
            <Button className="flex-1 h-14 text-lg font-mono tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all" onClick={() => window.location.href='/dashboard'}>
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // LOBBY VIEW
  if (!isStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-100 p-4 select-none">
        <div className="max-w-md text-center space-y-6 animate-in zoom-in-95 duration-300">
          <MonitorPlay size={48} className="mx-auto text-orange-500" />
          <h1 className="text-4xl font-headline font-bold">Concept Matcher</h1>
          <Alert variant="destructive" className="border-orange-500/50 bg-orange-500/10 text-orange-200 text-left">
            <AlertDescription className="text-sm font-mono leading-relaxed">
              Match the technical concepts to their correct definitions. <br/> 
              <strong className="text-orange-400">Locked Fullscreen Mode Required.</strong>
            </AlertDescription>
          </Alert>
          <div className="space-y-3 pt-4">
            <Button size="lg" className="w-full text-lg h-14 font-mono tracking-wider bg-orange-600 hover:bg-orange-700 transition-all shadow-[0_0_20px_rgba(2ea,88,12,0.3)] text-white" onClick={enterSecureMode}>
              Start Secure Match
            </Button>
            <Button variant="ghost" className="w-full font-mono text-slate-400 hover:text-slate-200" onClick={() => router.push('/games')}>Cancel</Button>
          </div>
        </div>
      </div>
    );
  }

  // GAME VIEW
  const matchedCount = Object.keys(matches).length;
  
  return (
    <SecureWrapper onViolation={handleViolation} isFinished={isFinished}>
      <div className="p-4 md:p-12 max-w-6xl mx-auto min-h-screen flex flex-col bg-slate-950 text-slate-100 animate-in fade-in">
        <header className="flex justify-between items-center mb-8 md:mb-12 border-b border-orange-500/30 pb-4">
          <span className="font-mono text-orange-500 font-bold tracking-widest flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-orange-500 animate-pulse" />
            MATCH_MODE_ACTIVE
          </span>
          <div className="flex items-center gap-4">
            <span className="font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded border border-slate-800">
              {Math.floor(elapsedTime / 60)}:{(elapsedTime % 60).toString().padStart(2, '0')}
            </span>
            <div className="text-lg font-mono border border-orange-500/30 px-4 py-1 rounded bg-orange-500/10 text-orange-400">
              Progress: {matchedCount} / {rawData.length}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 flex-1 pb-10">
          {/* Concepts Column */}
          <div className="space-y-4">
            {shuffledConcepts.map(item => {
              const isMatched = !!matches[item.id];
              const isSelected = selectedConcept === item.id;
              
              return (
                <button
                  key={item.id}
                  disabled={isMatched}
                  onClick={() => setSelectedConcept(item.id)}
                  className={`w-full p-4 md:p-6 rounded-xl border-2 transition-all text-left font-bold font-mono text-sm md:text-base ${
                    isMatched 
                      ? "bg-emerald-500/20 border-emerald-500 opacity-50 text-emerald-300" // Matched
                      : isSelected 
                        ? "border-orange-500 bg-orange-500/10 scale-[1.02] shadow-[0_0_20px_rgba(249,115,22,0.2)] text-orange-400" // Selected
                        : "border-slate-800 bg-slate-900 hover:border-slate-600 text-slate-200" // Unselected
                  }`}
                >
                  {item.concept}
                </button>
              );
            })}
          </div>

          {/* Definitions Column */}
          <div className="space-y-4">
            {shuffledDefinitions.map(item => {
              const isMatched = Object.values(matches).includes(item.id);
              
              return (
                <button
                  key={item.id}
                  disabled={isMatched}
                  onClick={() => selectedConcept && handlePairing(selectedConcept, item.id)}
                  className={`w-full p-4 md:p-6 rounded-xl border-2 transition-all text-sm leading-relaxed text-left font-mono ${
                    isMatched 
                      ? "bg-emerald-500/20 border-emerald-500 opacity-50 text-emerald-300" 
                      : "border-slate-800 bg-slate-900 hover:border-orange-500/50 hover:bg-slate-800 text-slate-300"
                  }`}
                >
                  {item.definition}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SecureWrapper>
  );
}
