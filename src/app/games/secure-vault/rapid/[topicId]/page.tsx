"use client";

import { use, useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { RAPID_FIRE_DB, type RapidFireStatement } from "@/lib/provided-questions";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Timer,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Zap,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Flame,
  Target,
  Clock,
  TrendingUp,
  ChevronDown,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { SecureWrapper } from "@/components/games/SecureWrapper";
import { useUser } from "@/firebase";
import { syncGameResult } from "@/firebase/firestore/sync-stats";
import { updateStreakOnQuizComplete } from "@/firebase/firestore/streak-logic";
import { findTopicDetails } from "@/lib/curriculum";

type GamePhase = "lobby" | "playing" | "review";

interface AnswerResult {
  statement: RapidFireStatement;
  userAnswer: boolean;
  isCorrect: boolean;
  timeTaken: number;
}

const TOTAL_TIME = 60;

export default function RapidFireVault({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = use(params);
  const router = useRouter();
  const { user } = useUser();

  const [phase, setPhase] = useState<GamePhase>("lobby");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [results, setResults] = useState<AnswerResult[]>([]);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);
  const [flashOverlay, setFlashOverlay] = useState<"correct" | "incorrect" | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  const topicDetails = findTopicDetails(topicId);
  const topicName = topicDetails?.topic?.name || topicId.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  // Shuffle statements once on mount for anti-cheat
  const statements = useMemo(() => {
    const raw = RAPID_FIRE_DB[topicId] || [];
    return [...raw].sort(() => Math.random() - 0.5);
  }, [topicId]);

  const currentStatement = statements[currentIndex];

  // ── Timer Logic ──
  useEffect(() => {
    if (phase !== "playing" || timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, timeLeft]);

  // Auto-finish when time runs out
  useEffect(() => {
    if (phase === "playing" && timeLeft <= 0) {
      finishGame();
    }
  }, [timeLeft, phase]);

  // ── Fullscreen Enforcement ──
  const startChallenge = async () => {
    if (statements.length === 0) {
      toast({ variant: "destructive", title: "No Data", description: "No statements available for this topic." });
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Continue even if fullscreen is denied
    }
    setPhase("playing");
    setTimeLeft(TOTAL_TIME);
    setCurrentIndex(0);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
    setQuestionStartTime(Date.now());
  };

  const handleViolation = () => {
    console.error("Security Breach Detected");
    window.location.href = "/dashboard?error=security_violation";
  };

  // ── Answer Handler ──
  const handleAnswer = useCallback((userAnswer: boolean) => {
    if (!currentStatement) return;

    const timeTaken = (Date.now() - questionStartTime) / 1000;
    const isCorrect = currentStatement.isTrue === userAnswer;

    const result: AnswerResult = {
      statement: currentStatement,
      userAnswer,
      isCorrect,
      timeTaken,
    };

    setResults(prev => [...prev, result]);
    setLastAnswerCorrect(isCorrect);

    // Flash overlay
    setFlashOverlay(isCorrect ? "correct" : "incorrect");
    setTimeout(() => setFlashOverlay(null), 300);

    // Streak tracking
    if (isCorrect) {
      setStreak(prev => {
        const next = prev + 1;
        setBestStreak(b => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }

    // Move to next or finish
    if (currentIndex < statements.length - 1) {
      setCurrentIndex(c => c + 1);
      setQuestionStartTime(Date.now());
    } else {
      finishGame();
    }
  }, [currentStatement, currentIndex, statements.length, questionStartTime]);

  // ── Keyboard shortcuts ──
  useEffect(() => {
    if (phase !== "playing") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "f" || e.key === "F") {
        handleAnswer(false);
      } else if (e.key === "ArrowRight" || e.key === "t" || e.key === "T") {
        handleAnswer(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, handleAnswer]);

  const finishGame = () => {
    setPhase("review");
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    // Sync results
    const correctCount = results.filter(r => r.isCorrect).length + (currentStatement && lastAnswerCorrect ? 0 : 0);
    const totalAnswered = results.length;
    const finalScore = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

    if (user && finalScore >= 50) {
      syncGameResult(user.uid, topicId, finalScore, "recall", topicName, topicDetails?.subjectId);
      updateStreakOnQuizComplete(user.uid).catch(console.error);
    }
  };

  const correctCount = results.filter(r => r.isCorrect).length;
  const totalAnswered = results.length;
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
  const avgTime = totalAnswered > 0 ? (results.reduce((a, r) => a + r.timeTaken, 0) / totalAnswered).toFixed(1) : "0.0";
  const cpm = totalAnswered > 0 ? Math.round((correctCount / ((TOTAL_TIME - timeLeft) || 1)) * 60) : 0;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const isTimeLow = timeLeft <= 10;
  const isTimeCritical = timeLeft <= 5;

  // ─────── LOBBY ───────
  if (phase === "lobby") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0e17] text-slate-100 p-8 select-none">
        <div className="max-w-lg w-full space-y-8 text-center">
          {/* Animated Icon */}
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 bg-orange-500/20 rounded-2xl blur-xl animate-pulse" />
            <div className="relative flex items-center justify-center w-full h-full bg-[#111827] border-2 border-orange-500/30 rounded-2xl">
              <Zap className="h-12 w-12 text-orange-400" fill="currentColor" />
            </div>
          </div>

          <div className="space-y-3">
            <Badge className="bg-orange-500/10 text-orange-400 border border-orange-500/20 font-mono text-xs px-3 py-1">
              TIMED CHALLENGE
            </Badge>
            <h1 className="text-3xl font-bold font-mono tracking-tight">Rapid Fire</h1>
            <p className="text-slate-400 font-mono text-sm">{topicName}</p>
          </div>

          <div className="bg-[#111827] border border-slate-700/50 rounded-xl p-6 text-left space-y-4">
            <div className="text-xs text-orange-400 font-mono uppercase tracking-widest mb-3">{"// mission briefing"}</div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <Timer className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
              <span className="font-mono">You have <span className="text-orange-400 font-bold">60 seconds</span> to answer all statements.</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <Target className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <span className="font-mono">Classify each statement as <span className="text-emerald-400">TRUE</span> or <span className="text-red-400">FALSE</span>.</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <Flame className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <span className="font-mono">Build a <span className="text-amber-400">streak</span> for consecutive correct answers.</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-300">
              <ShieldCheck className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
              <span className="font-mono">Use keyboard: <span className="text-sky-400">T</span> for True, <span className="text-sky-400">F</span> for False.</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              onClick={startChallenge}
              size="lg"
              disabled={statements.length === 0}
              className="w-full h-14 bg-orange-600 hover:bg-orange-500 text-white font-mono text-lg tracking-wider shadow-[0_0_30px_rgba(249,115,22,0.3)] hover:shadow-[0_0_50px_rgba(249,115,22,0.5)] transition-all"
            >
              <Zap className="mr-3 h-5 w-5" fill="currentColor" />
              START 60s CHALLENGE
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.push("/games")}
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

  // ─────── REVIEW ───────
  if (phase === "review") {
    const elapsedTime = TOTAL_TIME - timeLeft;
    const grade =
      accuracy >= 90 ? { label: "LEGENDARY", color: "text-amber-400", glow: "shadow-[0_0_80px_rgba(251,191,36,0.15)]", border: "border-amber-500/30", bg: "bg-amber-500" } :
      accuracy >= 75 ? { label: "EXCELLENT", color: "text-emerald-400", glow: "shadow-[0_0_80px_rgba(16,185,129,0.15)]", border: "border-emerald-500/30", bg: "bg-emerald-500" } :
      accuracy >= 50 ? { label: "GOOD EFFORT", color: "text-sky-400", glow: "shadow-[0_0_80px_rgba(56,189,248,0.15)]", border: "border-sky-500/30", bg: "bg-sky-500" } :
      { label: "KEEP PRACTICING", color: "text-red-400", glow: "shadow-[0_0_80px_rgba(239,68,68,0.15)]", border: "border-red-500/30", bg: "bg-red-500" };

    const circumference = 2 * Math.PI * 54;
    const strokeDashoffset = circumference - (accuracy / 100) * circumference;

    return (
      <div className="min-h-screen bg-[#0a0e17] text-slate-100 flex flex-col items-center p-4 md:p-8 select-none">
        <div className="w-full max-w-2xl space-y-8 animate-in fade-in zoom-in-95 duration-500">

          {/* ── Hero Card ── */}
          <div className={`relative bg-slate-900/50 backdrop-blur-xl ${grade.border} border rounded-3xl p-8 md:p-10 text-center ${grade.glow} overflow-hidden`}>
            {/* Subtle radial gradient behind */}
            <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent pointer-events-none" />

            {/* Animated Icon */}
            <div className="relative inline-flex p-4 bg-emerald-500/10 rounded-2xl mb-6">
              <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-xl animate-pulse" />
              <Zap className="relative w-12 h-12 text-emerald-400 fill-emerald-400/20" />
            </div>

            <h1 className={`text-3xl md:text-4xl font-black italic tracking-tight mb-1 ${grade.color}`}>
              CHALLENGE COMPLETE
            </h1>
            <p className="text-slate-500 uppercase tracking-[0.2em] text-xs font-mono mb-8">
              Rapid Fire Performance Report
            </p>

            {/* Accuracy Ring */}
            <div className="relative mx-auto w-36 h-36 mb-8">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="#1e293b" strokeWidth="8" />
                <circle
                  cx="60" cy="60" r="54" fill="none"
                  stroke={accuracy >= 75 ? "#10b981" : accuracy >= 50 ? "#38bdf8" : "#ef4444"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black font-mono text-white">{accuracy}%</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Accuracy</span>
              </div>
            </div>

            {/* ── Primary Stats Grid ── */}
            <div className="grid grid-cols-3 gap-3 md:gap-4 mb-2">
              {/* Correct */}
              <div className="bg-slate-800/50 backdrop-blur-md p-5 rounded-2xl border border-slate-700/50 space-y-2">
                <Target className="w-5 h-5 text-emerald-400 mx-auto" />
                <div className="text-2xl md:text-3xl font-black font-mono text-white">{correctCount}<span className="text-base font-normal text-slate-500">/{totalAnswered}</span></div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Correct</div>
              </div>

              {/* CPM — Hero Stat */}
              <div className="bg-emerald-500 p-5 rounded-2xl border border-emerald-400 text-emerald-950 space-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
                <Zap className="relative w-5 h-5 mx-auto" />
                <div className="relative text-2xl md:text-3xl font-black font-mono">{cpm}</div>
                <div className="relative text-[10px] font-bold uppercase tracking-widest font-mono">CPM (Speed)</div>
              </div>

              {/* Duration */}
              <div className="bg-slate-800/50 backdrop-blur-md p-5 rounded-2xl border border-slate-700/50 space-y-2">
                <Clock className="w-5 h-5 text-emerald-400 mx-auto" />
                <div className="text-2xl md:text-3xl font-black font-mono text-white">{elapsedTime}<span className="text-base font-normal text-slate-500">s</span></div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Duration</div>
              </div>
            </div>
          </div>

          {/* ── Secondary Stats ── */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/30 rounded-2xl p-4 text-center">
              <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1.5" fill="currentColor" />
              <div className="text-xl font-black font-mono text-amber-400">{bestStreak}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Best Streak</div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/30 rounded-2xl p-4 text-center">
              <TrendingUp className="w-4 h-4 text-sky-400 mx-auto mb-1.5" />
              <div className="text-xl font-black font-mono text-sky-400">{avgTime}s</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Avg / Question</div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/30 rounded-2xl p-4 text-center">
              <Timer className="w-4 h-4 text-orange-400 mx-auto mb-1.5" />
              <div className="text-xl font-black font-mono text-orange-400">{timeLeft > 0 ? timeLeft : 0}s</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Time Left</div>
            </div>
          </div>

          {/* ── Action Buttons ── */}
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => {
                setPhase("lobby");
                setResults([]);
                setCurrentIndex(0);
                setTimeLeft(TOTAL_TIME);
                setStreak(0);
                setBestStreak(0);
              }}
              className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold tracking-wider shadow-[0_0_30px_rgba(16,185,129,0.25)] hover:shadow-[0_0_50px_rgba(16,185,129,0.4)] transition-all"
            >
              <RotateCcw className="mr-3 h-5 w-5" /> TRY TO BEAT YOUR SCORE
            </Button>
            <Button
              variant="ghost"
              onClick={() => { window.location.href = "/games"; }}
              className="w-full h-12 text-slate-500 hover:text-slate-200 font-mono"
            >
              RETURN TO GAMES <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {/* ── Detailed Review (Collapsible) ── */}
          <details className="group">
            <summary className="cursor-pointer flex items-center justify-center gap-2 text-xs text-orange-400 font-mono uppercase tracking-widest hover:text-orange-300 transition-colors py-2">
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              Detailed Breakdown ({results.length} statements)
            </summary>
            <div className="space-y-3 mt-4">
              {results.map((r, i) => (
                <div
                  key={i}
                  className={`bg-slate-900/40 backdrop-blur-md border rounded-xl p-4 space-y-2.5 ${
                    r.isCorrect ? "border-emerald-500/20" : "border-red-500/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-600">Q{i + 1}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-600">{r.timeTaken.toFixed(1)}s</span>
                      {r.isCorrect ? (
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[10px] px-2 py-0.5">
                          <CheckCircle2 className="h-2.5 w-2.5 mr-1" /> CORRECT
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-mono text-[10px] px-2 py-0.5">
                          <XCircle className="h-2.5 w-2.5 mr-1" /> WRONG
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="font-mono text-sm text-slate-300 leading-relaxed">{r.statement.statement}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono">
                    <span className="text-slate-500">
                      Answer: <span className="text-emerald-400 font-bold">{r.statement.isTrue ? "TRUE" : "FALSE"}</span>
                    </span>
                    <span className="text-slate-500">
                      You said: <span className={r.isCorrect ? "text-emerald-400" : "text-red-400"}>{r.userAnswer ? "TRUE" : "FALSE"}</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500/80 font-mono leading-relaxed border-t border-slate-700/30 pt-2 mt-1">
                    💡 {r.statement.explanation}
                  </p>
                </div>
              ))}
            </div>
          </details>

          {/* Bottom spacer */}
          <div className="pb-4" />
        </div>
      </div>
    );
  }

  // ─────── PLAYING ───────
  const isGameFinished = phase !== "playing";
  return (
    <SecureWrapper onViolation={handleViolation} isFinished={isGameFinished}>
      <div className="min-h-screen bg-[#0a0e17] text-slate-100 flex flex-col select-none relative overflow-hidden">

        {/* Flash Overlay */}
        {flashOverlay && (
          <div
            className={`absolute inset-0 z-50 pointer-events-none transition-opacity duration-200 ${
              flashOverlay === "correct"
                ? "bg-emerald-500/15"
                : "bg-red-500/15"
            }`}
          />
        )}

        {/* Top Bar */}
        <div className="sticky top-0 z-40 bg-[#0a0e17]/95 backdrop-blur-md border-b border-slate-800">
          <Progress
            value={((currentIndex) / statements.length) * 100}
            className="h-1 rounded-none [&>div]:bg-orange-500"
          />
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-4">
              <Badge className="bg-[#111827] text-orange-400 border border-orange-500/20 font-mono text-xs">
                <Zap className="h-3 w-3 mr-1" fill="currentColor" /> RAPID FIRE
              </Badge>
              <span className="text-xs font-mono text-slate-500 hidden sm:block">
                {topicName}
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Streak Badge */}
              {streak >= 2 && (
                <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 font-mono text-xs animate-pulse">
                  <Flame className="h-3 w-3 mr-1" fill="currentColor" /> {streak}x STREAK
                </Badge>
              )}

              <span className="font-mono text-sm text-slate-400">
                {currentIndex + 1}/{statements.length}
              </span>

              {/* Timer */}
              <div className={`flex items-center gap-2 font-mono text-sm px-3 py-1 rounded-lg ${
                isTimeCritical
                  ? "bg-red-500/20 text-red-400 animate-pulse"
                  : isTimeLow
                  ? "bg-red-500/10 text-red-400"
                  : "bg-[#111827] text-orange-400"
              }`}>
                <Timer className="h-3.5 w-3.5" />
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-3xl space-y-10">

            {/* Statement Card */}
            <div className="bg-[#111827] border-2 border-slate-700/50 rounded-3xl p-8 md:p-12 shadow-2xl shadow-orange-500/5 min-h-[200px] flex items-center justify-center text-center">
              <h2 className="text-2xl md:text-4xl font-bold font-mono leading-tight text-white">
                {currentStatement?.statement}
              </h2>
            </div>

            {/* Live Score */}
            <div className="flex justify-center gap-6 text-sm font-mono text-slate-500">
              <span>Score: <span className="text-emerald-400 font-bold">{correctCount}</span>/{totalAnswered}</span>
              <span>Accuracy: <span className="text-orange-400 font-bold">{accuracy}%</span></span>
            </div>

            {/* Answer Buttons */}
            <div className="flex gap-4 md:gap-8">
              <Button
                onClick={() => handleAnswer(true)}
                className="flex-1 h-20 md:h-24 text-xl md:text-2xl bg-emerald-700/80 hover:bg-emerald-600 border-2 border-emerald-500/30 text-white rounded-2xl font-mono tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:shadow-[0_0_40px_rgba(16,185,129,0.3)] transition-all active:scale-95"
              >
                <CheckCircle2 className="mr-3 h-6 w-6 md:h-8 md:w-8" /> TRUE
              </Button>
              <Button
                onClick={() => handleAnswer(false)}
                className="flex-1 h-20 md:h-24 text-xl md:text-2xl bg-red-700/80 hover:bg-red-600 border-2 border-red-500/30 text-white rounded-2xl font-mono tracking-wider shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:shadow-[0_0_40px_rgba(239,68,68,0.3)] transition-all active:scale-95"
              >
                <XCircle className="mr-3 h-6 w-6 md:h-8 md:w-8" /> FALSE
              </Button>
            </div>

            {/* Keyboard hint */}
            <div className="flex justify-center gap-4 text-xs font-mono text-slate-600">
              <span>Press <kbd className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-400">T</kbd> or <kbd className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-400">→</kbd> for True</span>
              <span>Press <kbd className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-400">F</kbd> or <kbd className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-400">←</kbd> for False</span>
            </div>

            {/* Progress dots */}
            <div className="flex justify-center flex-wrap gap-2">
              {statements.map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all ${
                    results[i]?.isCorrect
                      ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                      : results[i]
                      ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                      : i === currentIndex
                      ? "bg-orange-400 scale-125 animate-pulse"
                      : "bg-slate-700"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </SecureWrapper>
  );
}
