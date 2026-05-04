"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UNIVERSAL_FLASHCARDS } from "@/lib/flashcard-registry";
import { Button } from "@/components/ui/button";
import { MonitorPlay, Trophy, ArrowRight, RotateCcw, ThumbsUp, ThumbsDown, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { SecureWrapper } from "@/components/games/SecureWrapper";
import { useUser } from "@/firebase";
import { syncGameResult } from "@/firebase/firestore/sync-stats";
import { updateStreakOnQuizComplete } from "@/firebase/firestore/streak-logic";
import { motion, AnimatePresence } from "framer-motion";

export default function SmartFlashcardsVault({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = use(params);
  const router = useRouter();
  const { user } = useUser();
  
  const [isStarted, setIsStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Load flashcards from the static registry
  const flashcards = UNIVERSAL_FLASHCARDS[topicId] || [
    { id: "fallback-1", question: "No flashcards found", answer: "Please configure flashcards in the registry." }
  ];

  const currentCard = flashcards[currentIndex];

  const enterSecureMode = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
         await document.documentElement.requestFullscreen();
      }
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
    window.location.href = "/dashboard?error=security_violation";
  };

  const handleNext = (knewIt: boolean) => {
    if (knewIt) setKnownCount(prev => prev + 1);
    
    setIsFlipped(false);
    
    if (currentIndex < flashcards.length - 1) {
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
    } else {
      handleFinish(knownCount + (knewIt ? 1 : 0));
    }
  };

  const handleFinish = (finalKnownCount: number) => {
    setIsFinished(true);
    
    // Calculate final score
    const percentage = Math.round((finalKnownCount / flashcards.length) * 100);
    
    // Sync into the global mastery and charts
    if (user?.uid) {
      syncGameResult(user.uid, topicId, percentage, 'recall', topicId);
      updateStreakOnQuizComplete(user.uid).catch(console.error);
    }
  };

  const handleExit = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }
    // Hard refresh to break state
    window.location.href = `/subjects`;
  };

  if (!isStarted) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-emerald-900/50 rounded-2xl p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MonitorPlay className="w-8 h-8 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 mb-2">Smart Flashcards</h1>
            <p className="text-slate-400">
              You are entering the Secure Vault. <b>Fullscreen is required</b>. Disabling fullscreen, switching tabs, or attempting to use browser inspect tools will result in an immediate security failure. 
            </p>
          </div>
          <Button onClick={enterSecureMode} size="lg" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12">
            Secure Launch
          </Button>
          <Button onClick={() => window.location.href='/games'} variant="ghost" className="w-full text-slate-400 hover:text-slate-200">
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  if (isFinished) {
    const percentage = Math.round((knownCount / flashcards.length) * 100);
    const isMastery = percentage >= 80;

    return (
      <SecureWrapper onViolation={handleViolation}>
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl animate-in zoom-in-95 duration-500">
            <div className="text-center space-y-6">
              <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center ${isMastery ? 'bg-emerald-500/20 text-emerald-500' : 'bg-orange-500/20 text-orange-500'}`}>
                <Trophy className="w-10 h-10" />
              </div>
              
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Recall Complete!</h2>
                <p className="text-slate-400">You knew {knownCount} out of {flashcards.length} concepts.</p>
              </div>

              <div className="flex items-center justify-center gap-4 py-4">
                <div className="text-center">
                  <div className="text-4xl font-black text-white">{percentage}%</div>
                  <div className="text-sm text-slate-500 uppercase tracking-wider font-bold mt-1">Mastery Score</div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800 space-y-3">
                <Button onClick={handleExit} className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 text-md font-bold">
                  Exit Vault
                </Button>
              </div>
            </div>
          </div>
        </div>
      </SecureWrapper>
    );
  }

  return (
    <SecureWrapper onViolation={handleViolation}>
      <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-transparent">
        
        {/* Header bar */}
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-slate-900/50">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleExit} className="text-slate-400 hover:text-white" title="Exit Vault">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-bold text-white tracking-tight">Smart Flashcards</h1>
              <div className="text-xs text-slate-500 font-mono tracking-wider uppercase">High Security Mode</div>
            </div>
          </div>
          
          <div className="text-right">
             <div className="text-sm font-bold text-white">{currentIndex + 1} / {flashcards.length}</div>
             <div className="text-xs text-slate-500">Cards Elapsed</div>
          </div>
        </header>

        {/* Progress Bar */}
        <Progress value={((currentIndex) / flashcards.length) * 100} className="h-1 bg-slate-900 rounded-none border-none">
          <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${((currentIndex) / flashcards.length) * 100}%` }} />
        </Progress>

        {/* Play Area */}
        <main className="flex-1 overflow-hidden flex flex-col items-center justify-center p-4 sm:p-8 perspective-1000">
          
          <div className="w-full max-w-2xl text-center space-y-8">
              <h2 className="text-slate-400 text-sm tracking-widest uppercase font-bold">
              {isFlipped ? "Answer" : "Question"}
            </h2>

            {/* Flashcard 3D flip container */}
            <div 
              className="relative w-full aspect-[3/2] sm:aspect-[2/1] cursor-pointer group" 
              style={{ perspective: "1000px" }}
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <motion.div
                className="w-full h-full relative"
                initial={false}
                animate={{ rotateX: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Front */}
                <div 
                  className="absolute inset-0 bg-slate-800 border-2 border-slate-700/50 rounded-3xl p-8 flex items-center justify-center shadow-2xl backface-hidden"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <h3 className="text-3xl sm:text-5xl font-black text-white text-center leading-tight">
                    {currentCard.question}
                  </h3>
                </div>

                {/* Back */}
                <div 
                  className="absolute inset-0 bg-emerald-950/30 border-2 border-emerald-900/50 rounded-3xl p-8 flex items-center justify-center shadow-2xl backface-hidden"
                  style={{ backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}
                >
                  <p className="text-xl sm:text-2xl font-medium text-emerald-50 text-center leading-relaxed">
                    {currentCard.answer}
                  </p>
                </div>
              </motion.div>
            </div>

            <p className="text-slate-500 text-sm animate-pulse flex items-center justify-center gap-2">
              <RotateCcw className="w-4 h-4" /> Click card to flip
            </p>

            {/* Assessment UI */}
            <AnimatePresence>
              {isFlipped && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 justify-center pt-8"
                >
                  <Button 
                    onClick={(e) => { e.stopPropagation(); handleNext(false); }}
                    variant="outline" 
                    size="lg" 
                    className="h-16 px-8 rounded-full border-red-900/50 bg-red-950/20 text-red-500 hover:bg-red-900/40 hover:text-red-400"
                  >
                    <ThumbsDown className="w-5 h-5 mr-2" /> Needs Practice
                  </Button>
                  
                  <Button 
                    onClick={(e) => { e.stopPropagation(); handleNext(true); }}
                    size="lg" 
                    className="h-16 px-8 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                  >
                    <ThumbsUp className="w-5 h-5 mr-2" /> Got it
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </main>

      </div>
    </SecureWrapper>
  );
}
