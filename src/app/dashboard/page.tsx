
"use client";

import { useState, useEffect } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { BrainCircuit, BookOpen, Trophy, Clock, ChevronRight, Loader2, Play, Zap } from 'lucide-react';
import Link from 'next/link';
import { formatAvgScore, formatStudyTime, computeSubjectMastery } from '@/lib/utils';
import { motion, useScroll, useTransform, Variants } from 'framer-motion';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase, useFirebase } from '@/firebase';
import { collection, query, limit, orderBy, doc, where } from 'firebase/firestore';

import { getTopicIdsForSubject, FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';
// MASTERY CALCULATION
import { useAllMastery } from '@/firebase/hooks/useTopicMastery';
import { getMasteryLabel, getMasteryColor } from '@/lib/mastery';

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const { user, isUserLoading, totalSeconds, todaySeconds, isActive } = useFirebase();
  const db = useFirestore();

  // MASTERY CALCULATION — real-time mastery data for all topics
  const { masteryMap, loading: isMasteryLoading } = useAllMastery(db, user?.uid);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch the user document directly for streak and profile stats
  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

  // Fetch specialized summary stats document (topicsMastered, averageQuizScore)
  const statsRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid, 'stats', 'summary');
  }, [user, db]);

  const { data: stats, isLoading: isStatsLoading } = useDoc(statsRef);

  // Fetch active subjects for the "Continue Learning" fallback
  const activeSubjectsQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(
      collection(db, 'users', user.uid, 'activeSubjects'),
      orderBy('lastAccessed', 'desc'),
      limit(1)
    );
  }, [user, db]);

  const { data: activeSubjects, isLoading: isActiveSubjectsLoading } = useCollection(activeSubjectsQuery);

  const lastSubjectId = userData?.lastStudiedSubjectId || activeSubjects?.[0]?.subjectId;
  const lastTopicId = userData?.lastStudiedTopicId;

  // Fetch topic progress for the last studied subject
  const topicProgressQuery = useMemoFirebase(() => {
    if (!user || !db || !lastSubjectId) return null;
    return query(
      collection(db, 'users', user.uid, 'learningProgress'),
      where('subjectId', '==', lastSubjectId)
    );
  }, [user, db, lastSubjectId]);

  const { data: topicProgressList, isLoading: isTopicProgressLoading } = useCollection(topicProgressQuery);

  // Fetch upcoming revision schedules
  const recommendationsQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(
      collection(db, 'users', user.uid, 'revisionSchedules'),
      orderBy('scheduledDate', 'asc'),
      limit(2)
    );
  }, [user, db]);

  const { data: recommendationsData } = useCollection(recommendationsQuery);

  const { scrollY } = useScroll();
  const headerBlur = useTransform(scrollY, [0, 50], ["blur(0px)", "blur(12px)"]);
  const headerBg = useTransform(scrollY, [0, 50], ["rgba(11, 15, 25, 0)", "rgba(17, 24, 39, 0.7)"]);

  if (!mounted || isUserLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium animate-pulse">Syncing your progress...</p>
        </div>
      </div>
    );
  }

  const topicsMastered = stats?.topicsMastered || 0;
  const currentStreak = userData?.currentStreak || 0;
  const longestStreak = userData?.longestStreak || 0;
  const averageQuizScore = userData?.avgQuizScore;
  const totalTopics = 48;

  const isDataLoading = isStatsLoading || isUserDataLoading;

  // MASTERY CALCULATION — compute subject mastery from real progress data
  let masteryPercent = 0;
  let subjectName = "Subject";
  let lastTopicMasteryLabel = '';
  let lastTopicMasteryColor = '';

  if (lastSubjectId) {
    const allTopicIds = getTopicIdsForSubject(lastSubjectId);

    // Average mastery across topics that have progress in this subject
    const subjectEntries = Object.values(masteryMap).filter(e => e.subjectId === lastSubjectId);
    if (subjectEntries.length > 0 && allTopicIds.length > 0) {
      const totalMastery = subjectEntries.reduce((sum, e) => sum + e.masteryPercent, 0);
      masteryPercent = Math.round(totalMastery / allTopicIds.length);
    } else {
      // Fallback to old logic if no progress docs exist yet
      const passedSet = new Set(
        (topicProgressList ?? [])
          .filter(t => (t.masteryScore ?? 0) >= 75 || t.isPassed)
          .map(t => t.topicId || t.id)
      );
      masteryPercent = computeSubjectMastery(allTopicIds, passedSet);
    }

    // Label for the last studied topic
    if (lastTopicId && masteryMap[lastTopicId]) {
      lastTopicMasteryLabel = getMasteryLabel(masteryMap[lastTopicId].masteryPercent);
      lastTopicMasteryColor = getMasteryColor(masteryMap[lastTopicId].masteryPercent);
    }

    // Find subject name
    const subject = FINALIZED_2ND_YEAR_CURRICULUM.find((s: any) => s.id === lastSubjectId);
    if (subject) {
      subjectName = subject.name;
    }
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 }
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <motion.header 
          style={{ backdropFilter: headerBlur, backgroundColor: headerBg }}
          className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b border-b-white/10 px-4 transition-colors"
        >
          <SidebarTrigger className="-ml-1" />
          <div className="ml-2 font-headline text-shimmer font-bold text-lg">Student Dashboard</div>
        </motion.header>
        <main className="flex flex-1 flex-col gap-4 p-4 md:p-8">
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <motion.div variants={itemVariants}>
              <Card className="h-full shadow-sm border-white/5 hover:border-primary/50 transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Topics Mastered</CardTitle>
                  <Trophy className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isDataLoading ? <Skeleton className="h-8 w-16" /> : `${topicsMastered} / ${totalTopics}`}
                  </div>
                  <Progress value={(topicsMastered / totalTopics) * 100} className="mt-2 h-1.5" />
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className={`relative overflow-hidden h-full shadow-sm transition-all ${currentStreak > 0 ? 'border-orange-500/30 bg-orange-500/5 hover:border-orange-500/50' : 'border-white/5 hover:border-accent/50'}`}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        Learning Streak
                      </p>
                      <h2 className="text-3xl font-bold mt-2 flex items-baseline gap-2">
                        {isDataLoading ? <Skeleton className="h-8 w-16" /> : (
                          <>
                            🔥 {currentStreak} 
                            <span className="text-lg font-normal text-muted-foreground">Days</span>
                          </>
                        )}
                      </h2>
                    </div>
                    <div className={`p-2 rounded-lg ${currentStreak > 0 ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-muted-foreground'}`}>
                      <Zap size={20} fill={currentStreak > 0 ? "currentColor" : "none"} />
                    </div>
                  </div>
                  
                  <div className="text-xs mt-4 text-muted-foreground">
                    {isDataLoading ? <Skeleton className="h-4 w-32" /> : (currentStreak > 0 
                      ? `Keep it up! Best streak: ${longestStreak} days`
                      : "Complete a quiz today to start your streak!")}
                  </div>
                </CardContent>
                
                {/* Visual progress bar at the bottom for the 24hr window */}
                {currentStreak > 0 && (
                  <div className="absolute bottom-0 left-0 h-1 bg-orange-500 w-full animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
                )}
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className={`h-full shadow-sm border-white/5 transition-all ${averageQuizScore !== undefined && averageQuizScore >= 75 ? 'border-yellow-500/50 bg-yellow-500/5' : 'hover:border-yellow-500/50'}`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Avg. Quiz Score</CardTitle>
                  <Trophy className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isDataLoading ? <Skeleton className="h-8 w-16" /> : formatAvgScore(averageQuizScore)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Based on recent attempts</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card className="h-full shadow-sm border-white/5 hover:border-muted-foreground/50 transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Time Studied</CardTitle>
                    {isActive && (
                      <div className="relative flex h-2 w-2 group cursor-help">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        <div className="absolute top-4 -left-16 w-32 hidden group-hover:block bg-popover text-popover-foreground text-xs rounded shadow-lg p-1 text-center z-50">
                          Time pauses when you switch tabs
                        </div>
                      </div>
                    )}
                  </div>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isDataLoading ? <Skeleton className="h-8 w-16" /> : formatStudyTime(totalSeconds || 0).hrs}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{isDataLoading ? <Skeleton className="h-4 w-24" /> : formatStudyTime(todaySeconds || 0).todayDisplay}</div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <motion.div variants={itemVariants} className="col-span-4 max-md:col-span-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="font-headline text-shimmer">Continue Learning</CardTitle>
                  <CardDescription>Pick up your active study sessions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(isTopicProgressLoading || isActiveSubjectsLoading || isMasteryLoading) ? (
                    <div className="space-y-4">
                      <Skeleton className="h-24 w-full rounded-lg" />
                    </div>
                  ) : lastSubjectId ? (
                      <div className="flex items-center gap-4 border border-white/5 p-4 rounded-lg bg-card/40 hover:bg-white/5 transition-colors group">
                        <div className="p-3 rounded-lg bg-primary/10">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-base line-clamp-1">{subjectName}</span>
                            {/* MASTERY CALCULATION — dynamic mastery display */}
                            <div className="flex items-center gap-2">
                              {lastTopicMasteryLabel && (
                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${lastTopicMasteryColor}`}>
                                  {lastTopicMasteryLabel}
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground font-bold">{masteryPercent}% Mastery</span>
                            </div>
                          </div>
                          <Progress value={masteryPercent} className="h-1.5" />
                        </div>
                        {lastTopicId ? (
                          <Link href={`/learn/2/cse/4/${lastSubjectId}/${lastTopicId}`}>
                            <Button size="sm" variant="ghost" className="rounded-full h-10 w-10 p-0 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-button-glow transition-all">
                              <Play className="h-4 w-4 fill-current" />
                            </Button>
                          </Link>
                        ) : (
                          <Link href={`/subjects/${lastSubjectId}`}>
                            <Button size="sm" variant="ghost" className="rounded-full h-10 w-10 p-0 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-button-glow transition-all">
                              <Play className="h-4 w-4 fill-current" />
                            </Button>
                          </Link>
                        )}
                      </div>
                  ) : (
                    <div className="text-center py-12 bg-white/5 rounded-lg border border-dashed border-white/10">
                      <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-4 opacity-20" />
                      <p className="text-muted-foreground mb-4">You haven't started any subjects yet.</p>
                      <Link href="/subjects">
                        <Button variant="outline" className="font-headline">Head to the Curriculum to begin!</Button>
                      </Link>
                    </div>
                  )}
                  <Button variant="outline" className="w-full font-headline mt-2" asChild>
                    <Link href="/subjects">View All Subjects</Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants} className="col-span-3 max-md:col-span-1">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="font-headline text-shimmer">Personalized For You</CardTitle>
                  <CardDescription>AI-suggested activities</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recommendationsData && recommendationsData.length > 0 ? (
                    recommendationsData.map((rec, i) => (
                      <div key={i} className={`p-4 rounded-lg border-l-4 bg-white/5 backdrop-blur-md ${rec.priority === 'high' ? 'border-primary' : 'border-accent'}`}>
                        <div className={`text-xs font-bold mb-1 uppercase tracking-tighter ${rec.priority === 'high' ? 'text-primary' : 'text-accent'}`}>
                          {rec.isRecommendedByAI ? 'AI RECOMMENDATION' : 'PLANNED REVISION'}
                        </div>
                        <div className="text-sm font-bold">Planned Study Session</div>
                        <p className="text-xs text-muted-foreground mt-1">Scheduled for {new Date(rec.scheduledDate).toLocaleDateString()}</p>
                        <Link href={`/subjects`}>
                          <Button size="sm" className="mt-3 text-xs h-8">Start Now</Button>
                        </Link>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-muted-foreground text-center py-12 bg-white/5 rounded-lg border border-dashed border-white/10">
                      <BrainCircuit className="h-10 w-10 text-accent mx-auto mb-4 opacity-20" />
                      <p>Finish your first study session to get personalized AI recommendations.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
