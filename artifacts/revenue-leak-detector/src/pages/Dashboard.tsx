import React from "react";
import { Link } from "wouter";
import {
  useGetDashboardSummary,
  useGetAiExecutiveSummary,
  useGetOnboardingProfile,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  BrainCircuit,
  Activity,
  TrendingUp,
  DollarSign,
} from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useGetDashboardSummary();
  const { data: aiSummary, isLoading: isAiLoading } = useGetAiExecutiveSummary();
  const { data: profile } = useGetOnboardingProfile();

  const healthColor = (s: number) =>
    s >= 80 ? "text-green-600" : s >= 60 ? "text-amber-500" : "text-destructive";

  const healthBg = (s: number) =>
    s >= 80 ? "bg-green-500/10 border-green-500/20" : s >= 60 ? "bg-amber-500/10 border-amber-500/20" : "bg-destructive/10 border-destructive/20";

  if (isSummaryLoading || isAiLoading) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-[400px] rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-[250px] rounded-xl" />
            <Skeleton className="h-[250px] rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const completionRate =
    summary.openActions + summary.completedActions > 0
      ? (summary.completedActions / (summary.openActions + summary.completedActions)) * 100
      : 0;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      {profile && (
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Welcome back{profile.businessName ? `, ${profile.businessName}` : ""}
            </h2>
            <p className="text-muted-foreground text-sm mt-0.5">Here's your revenue health overview.</p>
          </div>
          <Link href="/leaks">
            <Button variant="outline" size="sm">
              View All Leaks <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Health Score */}
        <Card className={`border ${healthBg(summary.revenueHealthScore)}`}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Health Score</p>
              <Activity className={`w-4 h-4 ${healthColor(summary.revenueHealthScore)}`} />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-4xl font-extrabold tabular-nums ${healthColor(summary.revenueHealthScore)}`}>
                {summary.revenueHealthScore}
              </span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
            <Progress value={summary.revenueHealthScore} className="mt-3 h-1.5" />
          </CardContent>
        </Card>

        {/* Revenue at Risk */}
        <Card className="border border-destructive/20 bg-destructive/[0.03]">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Revenue At Risk</p>
              <TrendingDown className="w-4 h-4 text-destructive" />
            </div>
            <div className="text-4xl font-extrabold tabular-nums text-destructive">
              {fmt(summary.revenueAtRisk)}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              across {summary.totalLeaks} active leak{summary.totalLeaks !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        {/* Open Actions */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Open Actions</p>
              <CheckCircle2 className="w-4 h-4 text-primary" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold tabular-nums">{summary.openActions}</span>
              <span className="text-sm text-muted-foreground">pending</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Progress value={completionRate} className="flex-1 h-1.5" />
              <span className="text-xs text-muted-foreground whitespace-nowrap">{summary.completedActions} done</span>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Recovered */}
        <Card className="border border-green-500/20 bg-green-500/[0.03]">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recovered</p>
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
            <div className="text-4xl font-extrabold tabular-nums text-green-600">
              {fmt(summary.revenueRecovered)}
            </div>
            <p className="text-xs text-muted-foreground mt-3">all-time recovery</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Top Leaks */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3 pt-5 px-6">
              <div>
                <CardTitle className="text-base font-semibold">Top Revenue Leaks</CardTitle>
                <CardDescription className="text-xs mt-0.5">Highest-priority items needing attention</CardDescription>
              </div>
              <Link href="/leaks">
                <Button variant="ghost" size="sm" className="text-xs h-7 px-2">
                  View all <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="px-6 pb-5 space-y-3">
              {summary.topLeaks.length > 0 ? summary.topLeaks.map((leak) => (
                <div
                  key={leak.id}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/30 hover:border-border/80 transition-all duration-150 cursor-pointer group"
                >
                  <div className={`p-2 rounded-md shrink-0 ${
                    leak.severity === "critical" ? "bg-destructive/10 text-destructive" :
                    leak.severity === "high" ? "bg-amber-500/10 text-amber-500" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{leak.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="capitalize text-[10px] h-4 px-1.5">
                        {leak.leakType.replace(/_/g, " ")}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">AI confidence: {leak.confidenceScore}%</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="font-bold text-destructive text-sm">{fmt(leak.revenueLossEstimate)}</span>
                    <Link href="/leaks">
                      <Button variant="secondary" size="sm" className="text-[10px] h-6 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        Review
                      </Button>
                    </Link>
                  </div>
                </div>
              )) : (
                <div className="py-10 text-center text-muted-foreground text-sm">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500 opacity-60" />
                  No active leaks detected — your funnel is healthy!
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="pb-3 pt-5 px-6">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <CardDescription className="text-xs mt-0.5">AI insights into your revenue funnel</CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-5">
              <div className="space-y-4">
                {summary.recentActivity.slice(0, 4).map((activity, idx) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="flex flex-col items-center gap-1 mt-1 shrink-0">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      {idx < 3 && <div className="w-px h-8 bg-border" />}
                    </div>
                    <div className="pb-2">
                      <p className="font-medium text-sm">{activity.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{activity.description}</p>
                      <p className="text-[10px] text-muted-foreground/60 mt-1">
                        {new Date(activity.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          {/* Best Next Action */}
          {summary.bestNextAction && (
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-3 pt-5 px-5">
                <Badge className="bg-primary text-primary-foreground border-none w-fit mb-2 text-[10px]">
                  ⭐ Best Next Action
                </Badge>
                <CardTitle className="text-sm font-semibold leading-snug">
                  {summary.bestNextAction.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                  {summary.bestNextAction.description}
                </p>
                <div className="rounded-lg bg-background border border-border p-3 mb-4">
                  <span className="text-[10px] text-muted-foreground block mb-1 uppercase tracking-wider font-semibold">Expected Recovery</span>
                  <span className="text-xl font-bold text-green-600">
                    {fmt(summary.bestNextAction.expectedRevenueRecovery)}
                  </span>
                </div>
                <Link href="/actions">
                  <Button className="w-full" size="sm">
                    Start Now <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* AI Executive Summary */}
          {aiSummary && (
            <Card>
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <BrainCircuit className="w-4 h-4 text-primary" />
                  AI Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <p className="text-xs leading-relaxed text-muted-foreground mb-4">{aiSummary.summary}</p>
                <div className="space-y-2">
                  <p className="text-xs font-semibold">Key Insights</p>
                  <ul className="space-y-2">
                    {aiSummary.keyInsights.map((insight, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <span className="text-primary mt-0.5 shrink-0">•</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Links */}
          <Card>
            <CardHeader className="pb-3 pt-5 px-5">
              <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5 space-y-2">
              {[
                { href: "/diagnoses", label: "View AI Diagnoses", icon: BrainCircuit },
                { href: "/impact", label: "Log Impact Record", icon: TrendingUp },
                { href: "/settings/integrations", label: "Connect Data Source", icon: DollarSign },
              ].map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href}>
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border hover:bg-muted/50 hover:border-border/80 active:scale-[0.99] transition-all duration-150 cursor-pointer">
                    <Icon className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-sm font-medium flex-1">{label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
