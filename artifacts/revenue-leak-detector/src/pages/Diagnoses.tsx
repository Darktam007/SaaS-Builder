import React, { useState } from "react";
import { useGetDiagnoses, useGetLeaks } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Activity, ArrowRight, BrainCircuit, Lightbulb, Target, AlertCircle, Sparkles, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

export default function Diagnoses() {
  const { data: diagnoses, isLoading } = useGetDiagnoses({
    query: { queryKey: ["getDiagnoses"] as any },
  });
  const { data: leaks } = useGetLeaks(undefined, {
    query: { queryKey: ["getLeaks", undefined] as any },
  });

  const queryClient = useQueryClient();
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const handleGenerate = async () => {
    const topLeak = leaks?.[0];
    if (!topLeak) return;
    setGenerating(true);
    setGenError(null);
    try {
      const res = await fetch("/api/diagnoses/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ leakId: topLeak.id }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to generate diagnosis");
      }
      await queryClient.invalidateQueries({ queryKey: ["getDiagnoses"] });
    } catch (e: any) {
      setGenError(e.message || "Something went wrong");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Diagnoses</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Deep analysis of your revenue leaks with root-cause explanations and fix playbooks.
          </p>
        </div>
        <Button
          size="sm"
          onClick={handleGenerate}
          disabled={generating || !leaks?.length}
          className="shrink-0"
        >
          {generating ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Analyzing…</>
          ) : (
            <><Sparkles className="w-4 h-4" /> Generate AI Diagnosis</>
          )}
        </Button>
      </div>

      {genError && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {genError}
        </div>
      )}

      {generating && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <BrainCircuit className="w-4 h-4 text-primary animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-semibold">AI is analyzing your top revenue leak…</p>
                <p className="text-xs text-muted-foreground">This takes about 5-10 seconds</p>
              </div>
            </div>
            <div className="space-y-2">
              {["Reviewing leak data", "Running root-cause analysis", "Building fix playbook"].map((step, i) => (
                <div key={step} className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? "bg-primary animate-pulse" : "bg-border"}`} />
                  <span className="text-xs text-muted-foreground">{step}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-5">
          {[1, 2].map((i) => <Skeleton key={i} className="h-72 w-full rounded-xl" />)}
        </div>
      ) : diagnoses && diagnoses.length > 0 ? (
        <div className="space-y-5">
          {diagnoses.map((diagnosis, idx) => (
            <Card key={diagnosis.id} className="overflow-hidden">
              {/* Accent top bar */}
              <div className="h-1 w-full bg-gradient-to-r from-primary via-purple-500 to-primary/30" />

              <CardHeader className="pb-4 px-5 pt-5 sm:px-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/8 border border-primary/15 px-2.5 py-1 rounded-full w-fit">
                    <BrainCircuit className="w-3.5 h-3.5" />
                    AI Analysis #{idx + 1}
                  </div>
                </div>
                <CardTitle className="text-lg sm:text-xl leading-snug">{diagnosis.whatIsHappening}</CardTitle>
              </CardHeader>

              <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
                <div className="grid lg:grid-cols-3 gap-4 sm:gap-5">
                  <div className="lg:col-span-2 space-y-4 sm:space-y-5">
                    {/* Why */}
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-semibold mb-2">
                        <Target className="w-4 h-4 text-muted-foreground shrink-0" />
                        Why it's happening
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {diagnosis.whyItIsHappening}
                      </p>
                    </div>

                    {/* Impact + Evidence */}
                    <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="bg-amber-500/8 border border-amber-500/20 p-4 rounded-xl">
                        <div className="flex items-center gap-1.5 mb-2">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <h5 className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                            Financial Impact
                          </h5>
                        </div>
                        <p className="text-sm text-amber-900/80 dark:text-amber-200/80 leading-relaxed">
                          {diagnosis.financialImpact}
                        </p>
                      </div>
                      <div className="bg-muted/50 border border-border p-4 rounded-xl">
                        <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                          Supporting Evidence
                        </h5>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {diagnosis.supportingEvidence}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Best Next Action Panel */}
                  <div className="bg-primary/5 border border-primary/15 rounded-xl p-4 sm:p-5 flex flex-col">
                    <div className="flex items-center gap-1.5 mb-3">
                      <Lightbulb className="w-4 h-4 text-primary shrink-0" />
                      <h4 className="text-sm font-semibold text-primary">Best Next Action</h4>
                    </div>
                    <p className="text-sm font-medium mb-4 leading-snug flex-1">
                      {diagnosis.bestNextAction}
                    </p>

                    {diagnosis.supportingActions.length > 0 && (
                      <div className="mb-4">
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                          Supporting Steps
                        </span>
                        <ul className="space-y-1.5">
                          {diagnosis.supportingActions.map((action: string, i: number) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                              <span className="text-primary mt-0.5 shrink-0">•</span>
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <Link href="/actions">
                      <Button className="w-full" size="sm">
                        Create Action Plan <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Activity}
          title="No diagnoses yet"
          description={leaks?.length ? "Click 'Generate AI Diagnosis' to analyze your top revenue leak with real AI." : "Add revenue leaks first, then generate an AI diagnosis."}
          actionLabel={leaks?.length ? "Generate AI Diagnosis" : undefined}
          onAction={leaks?.length ? handleGenerate : undefined}
        />
      )}
    </div>
  );
}
