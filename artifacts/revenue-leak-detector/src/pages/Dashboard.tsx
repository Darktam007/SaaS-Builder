import React from "react";
import { Link } from "wouter";
import { 
  useGetDashboardSummary, 
  useGetAiExecutiveSummary,
  useGetOnboardingProfile 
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
  Activity
} from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useGetDashboardSummary();
  const { data: aiSummary, isLoading: isAiLoading } = useGetAiExecutiveSummary();
  const { data: profile } = useGetOnboardingProfile();

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-amber-500";
    return "text-destructive";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  if (isSummaryLoading || isAiLoading) {
    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-[400px] rounded-xl" />
            <Skeleton className="h-[300px] rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-[250px] rounded-xl" />
            <Skeleton className="h-[300px] rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-6">
      {profile?.role === 'business_owner' && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold">Welcome back, {profile.businessName}</h2>
          <p className="text-muted-foreground">Here is your revenue health overview.</p>
        </div>
      )}

      {/* Top Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-medium text-muted-foreground">Revenue Health Score</p>
              <Activity className={`w-4 h-4 ${getHealthColor(summary.revenueHealthScore)}`} />
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className={`text-3xl font-bold ${getHealthColor(summary.revenueHealthScore)}`}>
                {summary.revenueHealthScore}
              </h3>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
            <Progress value={summary.revenueHealthScore} className="mt-4 h-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-medium text-muted-foreground">Revenue At Risk</p>
              <TrendingDown className="w-4 h-4 text-destructive" />
            </div>
            <h3 className="text-3xl font-bold text-destructive">
              {formatCurrency(summary.revenueAtRisk)}
            </h3>
            <p className="text-sm text-muted-foreground mt-2">from {summary.totalLeaks} active leaks</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-medium text-muted-foreground">Open Actions</p>
              <CheckCircle2 className="w-4 h-4 text-primary" />
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold">{summary.openActions}</h3>
              <span className="text-sm text-muted-foreground">pending</span>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Progress value={(summary.completedActions / (summary.openActions + summary.completedActions)) * 100} className="flex-1 h-2" />
              <span>{summary.completedActions} done</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-medium text-muted-foreground">Revenue Recovered</p>
              <TrendingDown className="w-4 h-4 text-green-600 rotate-180" />
            </div>
            <h3 className="text-3xl font-bold text-green-600">
              {formatCurrency(summary.revenueRecovered)}
            </h3>
            <p className="text-sm text-muted-foreground mt-2">All time recovery</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Top Revenue Leaks */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle>Top Revenue Leaks</CardTitle>
                <CardDescription>Highest priority items needing attention</CardDescription>
              </div>
              <Link href="/leaks">
                <Button variant="ghost" size="sm">View All <ArrowRight className="ml-2 w-4 h-4" /></Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {summary.topLeaks.length > 0 ? summary.topLeaks.map((leak) => (
                  <div key={leak.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg border border-border bg-card">
                    <div className="flex items-start gap-4 mb-2 sm:mb-0">
                      <div className={`p-2 rounded-md ${
                        leak.severity === 'critical' ? 'bg-destructive/10 text-destructive' :
                        leak.severity === 'high' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{leak.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="capitalize">{leak.leakType.replace('_', ' ')}</Badge>
                          <span className="text-xs text-muted-foreground">Confidence: {leak.confidenceScore}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <span className="font-bold text-destructive">{formatCurrency(leak.revenueLossEstimate)}</span>
                      <Link href={`/leaks`}>
                        <Button variant="secondary" size="sm">Review</Button>
                      </Link>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-muted-foreground">No active leaks detected.</div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Diagnoses */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Diagnoses</CardTitle>
              <CardDescription>AI insights into your revenue funnel</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="space-y-4">
                {summary.recentActivity.slice(0, 3).map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4">
                    <div className="w-2 h-2 mt-2 rounded-full bg-primary" />
                    <div>
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(activity.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Best Next Action */}
          {summary.bestNextAction && (
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-primary hover:bg-primary text-primary-foreground border-none">⭐ Best Next Action</Badge>
                </div>
                <CardTitle className="text-lg">{summary.bestNextAction.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {summary.bestNextAction.description}
                </p>
                <div className="bg-background rounded-md p-3 mb-4 border border-border">
                  <span className="text-xs text-muted-foreground block mb-1">Expected Recovery</span>
                  <span className="text-lg font-bold text-green-600">{formatCurrency(summary.bestNextAction.expectedRevenueRecovery)}</span>
                </div>
                <Link href="/actions">
                  <Button className="w-full">Start Now</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* AI Executive Summary */}
          {aiSummary && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BrainCircuit className="w-5 h-5 text-primary" />
                  AI Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-4 leading-relaxed">{aiSummary.summary}</p>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold">Key Insights</h4>
                  <ul className="space-y-2">
                    {aiSummary.keyInsights.map((insight, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2 text-muted-foreground">
                        <span className="text-primary mt-1">•</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}