import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Rocket, Target, BookOpen, ChevronRight, CheckCircle2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { NavbarAuthButtons } from '@/components/navbar-auth-buttons';

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-learning');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <Link className="flex items-center justify-center" href="/">
          <BrainCircuit className="h-6 w-6 text-primary" />
          <span className="ml-2 text-xl font-headline font-bold text-primary">CampusIQ</span>
        </Link>
        <NavbarAuthButtons />
      </header>
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-40 overflow-hidden">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
              <div className="flex flex-col justify-center space-y-8">
                <div className="space-y-4">
                  <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                    Smart Learning for College
                  </div>
                  <h1 className="text-4xl font-headline font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                    Master Your Syllabus with <span className="text-primary italic">AI Precision</span>
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl font-body leading-relaxed">
                    Transform your complex 1st–4th year engineering and science curriculum into bite-sized, interactive learning activities designed for maximum retention.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Link href="/signup">
                    <Button size="lg" className="px-8 font-headline text-lg h-14 w-full min-[400px]:w-auto">
                      Start Learning Now <Rocket className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="#features">
                    <Button variant="outline" size="lg" className="px-8 font-headline text-lg h-14 w-full min-[400px]:w-auto">
                      How it Works
                    </Button>
                  </Link>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Free for students</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>AI-Powered</span>
                  </div>
                </div>
              </div>
              <div className="relative aspect-video lg:aspect-square rounded-2xl overflow-hidden shadow-2xl border-4 border-white/50">
                {heroImage && (
                  <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                    priority
                    data-ai-hint={heroImage.imageHint}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-20 bg-muted/30">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-4xl md:text-5xl">Engineered for Success</h2>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                We combine cognitive science with advanced AI to create the ultimate study companion for your academic journey.
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="group flex flex-col items-start space-y-4 p-8 rounded-2xl border bg-card hover:border-primary/50 hover:shadow-xl transition-all duration-300">
                <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-headline font-bold">Study Sessions</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">AI-generated summaries and key points tailored to your specific university branch and year.</p>
              </div>
              <div className="group flex flex-col items-start space-y-4 p-8 rounded-2xl border bg-card hover:border-accent/50 hover:shadow-xl transition-all duration-300">
                <div className="p-3 rounded-xl bg-accent/10 group-hover:bg-accent/20 transition-colors">
                  <Target className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-headline font-bold">Dynamic Quizzes</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Test your knowledge with adaptive MCQs that focus on your areas for improvement.</p>
              </div>
              <div className="group flex flex-col items-start space-y-4 p-8 rounded-2xl border bg-card hover:border-primary/50 hover:shadow-xl transition-all duration-300">
                <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <Rocket className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-headline font-bold">Recall Games</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Boost retention with interactive flashcards and context-filling memory challenges.</p>
              </div>
              <div className="group flex flex-col items-start space-y-4 p-8 rounded-2xl border bg-card hover:border-accent/50 hover:shadow-xl transition-all duration-300">
                <div className="p-3 rounded-xl bg-accent/10 group-hover:bg-accent/20 transition-colors">
                  <BrainCircuit className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-headline font-bold">Adaptive Engine</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Personalized learning paths that evolve based on your performance analytics.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Syllabus Section */}
        <section className="w-full py-24">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="bg-primary/5 rounded-[2rem] p-8 md:p-16 border border-primary/10 overflow-hidden relative">
              <div className="grid gap-12 lg:grid-cols-2 items-center">
                <div className="space-y-6 relative z-10">
                  <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-4xl md:text-5xl">From Syllabus to Mastery</h2>
                  <p className="text-muted-foreground md:text-lg">
                    Stop struggling with dense textbooks. Select your branch and year, and CampusIQ creates a structured learning plan instantly.
                  </p>
                  <ul className="space-y-3">
                    {['1st Year - Foundation', '2nd Year - Core Engineering', '3rd Year - Specialization', '4th Year - Advanced Systems'].map((step, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                          {i + 1}
                        </div>
                        <span className="font-medium">{step}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant="link" asChild className="p-0 text-primary font-bold text-lg group">
                    <Link href="/subjects">
                      Explore all subjects <ChevronRight className="ml-1 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </div>
                <div className="relative group perspective-1000">
                   <div className="bg-card border-2 border-white/50 rounded-2xl shadow-2xl p-6 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                      <div className="flex items-center gap-3 mb-6 border-b pb-4">
                        <div className="w-10 h-10 rounded bg-primary/20 flex items-center justify-center">
                          <BookOpen className="text-primary h-6 w-6" />
                        </div>
                        <div>
                          <div className="font-bold">DBMS - Normalization</div>
                          <div className="text-xs text-muted-foreground">Unit 3: Relational Design</div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                        <div className="h-4 bg-muted rounded w-1/2 animate-pulse" />
                        <div className="h-20 bg-primary/10 rounded-xl flex items-center justify-center border-2 border-dashed border-primary/20">
                           <span className="text-primary font-bold text-sm">Interactive Flashcard</span>
                        </div>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-24 bg-primary text-primary-foreground overflow-hidden relative">
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-accent/20 rounded-full blur-3xl" />
          <div className="container px-4 md:px-6 mx-auto relative z-10">
            <div className="flex flex-col items-center space-y-8 text-center">
              <h2 className="text-4xl font-headline font-bold tracking-tighter sm:text-5xl md:text-6xl">
                Ready to Boost Your Grades?
              </h2>
              <p className="mx-auto max-w-[600px] text-primary-foreground/80 md:text-xl">
                Join thousands of students who are already using CampusIQ to simplify their complex syllabus.
              </p>
              <Link href="/signup">
                <Button size="lg" variant="secondary" className="px-12 py-7 font-headline text-xl rounded-full shadow-2xl hover:scale-105 transition-transform">
                  Create Your Free Account
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-6 sm:flex-row py-12 w-full shrink-0 items-center px-4 md:px-12 border-t bg-card">
        <div className="flex items-center gap-2">
           <BrainCircuit className="h-6 w-6 text-primary" />
           <span className="font-headline font-bold text-lg">CampusIQ</span>
        </div>
        <p className="text-xs text-muted-foreground sm:ml-4">© 2024 CampusIQ. Built for students, by AI.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-8">
          <Link className="text-xs font-medium hover:text-primary transition-colors" href="#">Features</Link>
          <Link className="text-xs font-medium hover:text-primary transition-colors" href="#">Curriculum</Link>
          <Link className="text-xs font-medium hover:text-primary transition-colors" href="#">Privacy</Link>
          <Link className="text-xs font-medium hover:text-primary transition-colors" href="#">Terms</Link>
        </nav>
      </footer>
    </div>
  );
}
