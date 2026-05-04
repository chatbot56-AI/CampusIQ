"use client";

import { useState, useEffect, useMemo } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  Cell,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, AlertCircle, CheckCircle2, Loader2, BookOpen, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { findTopicDetails, FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';
// MASTERY CALCULATION
import { useAllMastery } from '@/firebase/hooks/useTopicMastery';
import { getMasteryLabel, getMasteryColor } from '@/lib/mastery';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const defaultPerformanceData = [
  { name: 'Mon', score: 0 },
  { name: 'Tue', score: 0 },
  { name: 'Wed', score: 0 },
  { name: 'Thu', score: 0 },
  { name: 'Fri', score: 0 },
  { name: 'Sat', score: 0 },
  { name: 'Sun', score: 0 },
];

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  // MASTERY CALCULATION — real-time mastery data for all topics
  const { masteryMap, loading: isMasteryLoading } = useAllMastery(db, user?.uid);

  useEffect(() => {
    setMounted(true);
  }, []);

  const analyticsRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid, 'stats', 'analytics');
  }, [user, db]);

  const progressQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return collection(db, 'users', user.uid, 'learningProgress');
  }, [user, db]);

  const { data: analytics, isLoading: isAnalyticsLoading } = useDoc(analyticsRef);
  const { data: progress, isLoading: isProgressLoading } = useCollection(progressQuery);

  // MASTERY CALCULATION — derive all data from masteryMap, falling back to learningProgress
  const masteryEntries = useMemo(() => Object.values(masteryMap), [masteryMap]);

  // MASTERY CALCULATION — average mastery across all topics
  const averageMastery = useMemo(() => {
    if (masteryEntries.length === 0) return 0;
    const sum = masteryEntries.reduce((acc, e) => acc + e.masteryPercent, 0);
    return Math.round(sum / masteryEntries.length);
  }, [masteryEntries]);

  // Transform progress data for Subject Mastery Bar Chart
  const subjectMasteryData = useMemo(() => {
    // MASTERY CALCULATION — prefer new progress collection
    const source = masteryEntries.length > 0 ? masteryEntries : (progress ?? []);
    if (source.length === 0) return [];

    const subjectsMap: Record<string, { total: number; count: number; accuracy: number; consistency: number; recency: number }> = {};

    source.forEach((item: any) => {
      const subject = item.subjectName || 'General';
      if (!subjectsMap[subject]) {
        subjectsMap[subject] = { total: 0, count: 0, accuracy: 0, consistency: 0, recency: 0 };
      }
      subjectsMap[subject].total += item.masteryPercent ?? item.masteryScore ?? 0;
      subjectsMap[subject].count += 1;
      subjectsMap[subject].accuracy += item.quizAccuracy ?? 0;
      subjectsMap[subject].consistency += item.consistencyScore ?? 0;
      subjectsMap[subject].recency += item.recencyScore ?? 0;
    });

    const colors = ['hsl(var(--primary))', 'hsl(var(--accent))', '#f59e0b', '#10b981', '#ef4444'];

    return Object.entries(subjectsMap).map(([subject, data], index) => ({
      subject,
      mastery: Math.round(data.total / data.count),
      accuracy: Math.round(data.accuracy / data.count),
      consistency: Math.round(data.consistency / data.count),
      recency: Math.round(data.recency / data.count),
      fill: colors[index % colors.length]
    })).sort((a, b) => b.mastery - a.mastery);
  }, [masteryEntries, progress]);

  // MASTERY CALCULATION — filter for Strong/Weak topics using new mastery data
  const strongTopics = useMemo(() => {
    if (masteryEntries.length > 0) {
      return masteryEntries
        .filter(t => t.masteryPercent >= 80)
        .sort((a, b) => b.masteryPercent - a.masteryPercent)
        .slice(0, 5);
    }
    if (!progress) return [];
    return progress
      .filter((t: any) => t.masteryScore >= 80)
      .sort((a: any, b: any) => b.masteryScore - a.masteryScore)
      .slice(0, 5);
  }, [masteryEntries, progress]);

  const weakTopics = useMemo(() => {
    if (masteryEntries.length > 0) {
      return masteryEntries
        .filter(t => t.masteryPercent <= 50)
        .sort((a, b) => a.masteryPercent - b.masteryPercent)
        .slice(0, 5);
    }
    if (!progress) return [];
    return progress
      .filter((t: any) => t.masteryScore <= 50)
      .sort((a: any, b: any) => a.masteryScore - b.masteryScore)
      .slice(0, 5);
  }, [masteryEntries, progress]);

  if (!mounted || isUserLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const chartData = analytics?.scoreHistory?.map((item: any) => ({
    name: days[new Date(item.date).getDay()],
    score: item.averageScore
  })) || defaultPerformanceData;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="ml-2 font-headline font-bold text-lg">Personalized Analytics</div>
        </header>
        <main className="flex-1 p-4 md:p-8 space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
             <Card className="bg-primary/5 border-primary/20">
               <CardHeader className="pb-2">
                 <CardDescription className="text-primary font-bold">OVERALL ACCURACY</CardDescription>
                 <CardTitle className="text-4xl font-headline">
                   {isAnalyticsLoading ? <Skeleton className="h-10 w-20" /> : `${analytics?.overallAccuracy || 0}%`}
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 {analytics?.accuracyTrend && (
                   <div className="flex items-center text-xs text-green-600 font-bold">
                     <TrendingUp className="h-3 w-3 mr-1" /> {analytics.accuracyTrend > 0 ? '+' : ''}{analytics.accuracyTrend}% from last week
                   </div>
                 )}
               </CardContent>
             </Card>
             <Card className="bg-accent/5 border-accent/20">
               <CardHeader className="pb-2">
                 <CardDescription className="text-accent font-bold">QUIZZES TAKEN</CardDescription>
                 <CardTitle className="text-4xl font-headline">
                   {isAnalyticsLoading ? <Skeleton className="h-10 w-20" /> : analytics?.quizzesTaken || 0}
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="flex items-center text-xs text-muted-foreground font-bold">
                   Based on active sessions
                 </div>
               </CardContent>
             </Card>
             <Card className="bg-orange-50 border-orange-100">
               <CardHeader className="pb-2">
                 <CardDescription className="text-orange-600 font-bold">RECALL SESSIONS</CardDescription>
                 <CardTitle className="text-4xl font-headline">
                   {isAnalyticsLoading ? <Skeleton className="h-10 w-20" /> : analytics?.recallSessions || 0}
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="flex items-center text-xs text-muted-foreground font-bold">
                   Flashcards & Games
                 </div>
               </CardContent>
             </Card>
          </div>

          {/* MASTERY CALCULATION — average mastery summary stat */}
          {masteryEntries.length > 0 && (
            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Average Mastery Across All Topics</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{masteryEntries.length} topic{masteryEntries.length !== 1 ? 's' : ''} tracked</p>
                </div>
                <div className="text-3xl font-headline font-bold text-emerald-600 dark:text-emerald-400">{averageMastery}%</div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Score Trend</CardTitle>
                <CardDescription>Daily performance across all activities</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                {isAnalyticsLoading ? (
                  <Skeleton className="w-full h-full rounded-xl" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                         contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: "hsl(var(--primary))" }} 
                        activeDot={{ r: 6 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Subject Mastery</CardTitle>
                <CardDescription>Progress per individual subject</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                {isProgressLoading ? (
                  <Skeleton className="w-full h-full rounded-xl" />
                ) : subjectMasteryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectMasteryData} layout="vertical">
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis dataKey="subject" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={80} />
                      <Tooltip 
                        cursor={{fill: 'transparent'}}
                        contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
                        content={({ active, payload }) => {
                          if (!active || !payload || !payload[0]) return null;
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-xl border bg-popover p-3 text-popover-foreground shadow-md text-xs space-y-1">
                              <p className="font-bold text-sm">{d.subject}</p>
                              <p>Overall Mastery: <span className="font-bold">{d.mastery}%</span></p>
                              {d.accuracy !== undefined && <p>Quiz Accuracy: {d.accuracy}%</p>}
                              {d.consistency !== undefined && <p>Consistency: {d.consistency}%</p>}
                              {d.recency !== undefined && <p>Recency: {d.recency}%</p>}
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="mastery" radius={[0, 4, 4, 0]} barSize={32}>
                        {subjectMasteryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
                    <BookOpen className="h-8 w-8 opacity-20" />
                    <p className="text-sm">No progress data available yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
             <Card className="border-red-500/20 dark:border-red-500/10">
               <CardHeader>
                 <CardTitle className="font-headline text-red-600 dark:text-red-400 flex items-center gap-2">
                   <AlertCircle className="h-5 w-5" /> Weak Topics
                 </CardTitle>
                 <CardDescription>Topics requiring revision (Score ≤ 50%)</CardDescription>
               </CardHeader>
               <CardContent className="space-y-3">
                  {isProgressLoading ? (
                    [1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
                  ) : weakTopics.length > 0 ? (
                    weakTopics.map((t: any, i: number) => {
                      const details = findTopicDetails(t.topicId || t.id);
                      const subject = details ? FINALIZED_2ND_YEAR_CURRICULUM.find(s => s.id === details.subjectId) : null;
                      const year = subject?.academicYear || '2';
                      const branch = subject?.academicBranch || 'cse';
                      const semester = subject?.academicSemester || '3';
                      const learnUrl = details
                        ? `/learn/${year}/${branch}/${semester}/${details.subjectId}/${t.topicId || t.id}`
                        : `/subjects`;

                      return (
                        <div key={i} className="flex items-center justify-between p-4 border rounded-xl bg-red-50/50 dark:bg-red-500/5 border-red-200/50 dark:border-red-500/10 group transition-colors hover:bg-red-100/50 dark:hover:bg-red-500/10">
                          <div className="flex-1 min-w-0 mr-3">
                            <div className="font-bold text-sm truncate">{t.topicName || 'Unknown Topic'}</div>
                            <div className="text-xs text-muted-foreground">{t.subjectName || 'General'}</div>
                            <div className="flex items-center gap-2 mt-1.5">
                              <div className="flex-1 h-1.5 bg-red-200 dark:bg-red-900/30 rounded-full overflow-hidden max-w-[120px]">
                                <div className="h-full bg-red-500 rounded-full transition-all" style={{ width: `${t.masteryPercent ?? t.masteryScore}%` }} />
                              </div>
                              <span className="text-[10px] font-mono text-red-600 dark:text-red-400 font-bold">{t.masteryPercent ?? t.masteryScore}%</span>
                              {(t.attemptCount ?? t.attempts) && <span className="text-[10px] text-muted-foreground">· {t.attemptCount ?? t.attempts} attempt{(t.attemptCount ?? t.attempts) !== 1 ? 's' : ''}</span>}
                            </div>
                          </div>
                          <Link href={learnUrl}>
                            <Button size="sm" variant="ghost" className="text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 gap-1 shrink-0">
                              Review <ArrowRight className="h-3 w-3" />
                            </Button>
                          </Link>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle2 className="h-8 w-8 text-emerald-500/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No weak topics! You&apos;re doing great.</p>
                    </div>
                  )}
               </CardContent>
             </Card>

             <Card className="border-green-500/20 dark:border-green-500/10">
               <CardHeader>
                 <CardTitle className="font-headline text-green-600 dark:text-green-400 flex items-center gap-2">
                   <CheckCircle2 className="h-5 w-5" /> Strong Topics
                 </CardTitle>
                 <CardDescription>Consistently high performance (Score ≥ 80%)</CardDescription>
               </CardHeader>
               <CardContent className="space-y-3">
                  {isProgressLoading ? (
                    [1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
                  ) : strongTopics.length > 0 ? (
                    strongTopics.map((t: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-4 border rounded-xl bg-green-50/50 dark:bg-emerald-500/5 border-green-200/50 dark:border-emerald-500/10">
                        <div className="flex-1 min-w-0 mr-3">
                          <div className="font-bold text-sm truncate">{t.topicName || 'Unknown Topic'}</div>
                          <div className="text-xs text-muted-foreground">{t.subjectName || 'General'}</div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <div className="flex-1 h-1.5 bg-green-200 dark:bg-emerald-900/30 rounded-full overflow-hidden max-w-[120px]">
                              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${t.masteryPercent ?? t.masteryScore}%` }} />
                            </div>
                            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">{t.masteryPercent ?? t.masteryScore}%</span>
                            {(t.attemptCount ?? t.attempts) && <span className="text-[10px] text-muted-foreground">· {t.attemptCount ?? t.attempts} attempt{(t.attemptCount ?? t.attempts) !== 1 ? 's' : ''}</span>}
                          </div>
                        </div>
                        <Badge className="bg-emerald-600 shrink-0">Mastered</Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <BookOpen className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Complete quizzes to identify your strong topics!</p>
                    </div>
                  )}
               </CardContent>
             </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
