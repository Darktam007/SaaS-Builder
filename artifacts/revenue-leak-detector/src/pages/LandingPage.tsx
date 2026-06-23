import React from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  ArrowRight, 
  BarChart3, 
  Search, 
  Zap, 
  Target, 
  Activity, 
  TrendingDown, 
  Crosshair, 
  Users, 
  ShoppingCart,
  PieChart
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Logo" className="h-8 w-8" />
            <span className="font-bold text-lg tracking-tight">Revenue Leak Detector</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-sm font-medium hover:text-primary transition-colors">
              Sign In
            </Link>
            <Link href="/sign-up">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-10" />
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight mb-6 leading-tight">
              Stop Guessing Where Revenue Is <span className="text-primary">Leaking.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-xl">
              AI-powered revenue intelligence that identifies where your business is losing money and shows exactly how to fix it.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/sign-up">
                <Button size="lg" className="h-12 px-8 text-base">
                  Start Free Analysis <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-12 px-8 text-base">
                Watch Demo
              </Button>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border">
              <img 
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80" 
                alt="Business professional analyzing data" 
                className="w-full h-auto object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
            </div>
            
            {/* Floating badge */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="absolute -bottom-6 -left-6 bg-card p-6 rounded-xl shadow-xl border border-border flex items-center gap-4"
            >
              <div className="w-16 h-16 rounded-full flex items-center justify-center bg-green-500/10">
                <span className="text-2xl font-bold text-green-500">84</span>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Revenue Health Score</p>
                <p className="text-lg font-bold text-foreground">Good Standing</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-medium text-muted-foreground mb-8 uppercase tracking-wider">
            Trusted by 2,400+ businesses worldwide
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            <span className="text-2xl font-bold font-serif">Acme Corp</span>
            <span className="text-2xl font-bold">Quantum</span>
            <span className="text-2xl font-black italic">Globex</span>
            <span className="text-2xl font-semibold tracking-widest">SOYUZ</span>
            <span className="text-2xl font-bold font-mono">Initech</span>
          </div>
        </div>
      </section>

      {/* Problems Section */}
      <section className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Recognize your situation?</h2>
            <p className="text-muted-foreground">If you're experiencing any of these symptoms, you have active revenue leaks.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: TrendingDown, title: "I'm spending on ads but not seeing returns", color: "text-red-500", bg: "bg-red-500/10" },
              { icon: Activity, title: "My conversion rate dropped and I don't know why", color: "text-amber-500", bg: "bg-amber-500/10" },
              { icon: Users, title: "Customers are churning faster than I can acquire", color: "text-red-500", bg: "bg-red-500/10" },
              { icon: ShoppingCart, title: "My checkout flow is leaking sales", color: "text-amber-500", bg: "bg-amber-500/10" },
              { icon: Crosshair, title: "I don't know which campaigns are actually working", color: "text-amber-500", bg: "bg-amber-500/10" },
              { icon: PieChart, title: "I'm flying blind on revenue data", color: "text-red-500", bg: "bg-red-500/10" }
            ].map((problem, i) => (
              <div key={i} className="p-6 rounded-2xl bg-card border border-border flex items-start gap-4">
                <div className={`p-3 rounded-lg ${problem.bg} shrink-0`}>
                  <problem.icon className={`w-6 h-6 ${problem.color}`} />
                </div>
                <h3 className="font-medium text-lg leading-snug">{problem.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto bg-primary text-primary-foreground rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&q=80')] opacity-10 object-cover mix-blend-overlay" />
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-6">Ready to find your revenue leaks?</h2>
            <p className="text-xl opacity-90 mb-10 max-w-2xl mx-auto">
              Join thousands of businesses that have optimized their funnel and recovered lost revenue with our AI intelligence.
            </p>
            <Link href="/sign-up">
              <Button size="lg" variant="secondary" className="h-14 px-10 text-lg">
                Start Free Analysis
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border bg-card">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Logo" className="h-6 w-6 grayscale" />
            <span className="font-semibold text-muted-foreground">Revenue Leak Detector</span>
          </div>
          <div className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Revenue Leak Detector. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}