import React from "react";
import { useGetDiagnoses } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Activity, ArrowRight, BrainCircuit, Lightbulb, Target, AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function Diagnoses() {
  const { data: diagnoses, isLoading } = useGetDiagnoses({
    query: { queryKey: ["getDiagnoses"] as any },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Diagnoses</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Deep analysis of your revenue leaks with root-cause explanations and fix playbooks.
        </p>
      </div>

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

              <CardHeader className="pb-4 px-6 pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/8 border border-primary/15 px-2.5 py-1 rounded-full">
                    <BrainCircuit className="w-3.5 h-3.5" />
                    AI Analysis #{idx + 1}
                  </div>
                </div>
                <CardTitle className="text-xl leading-snug">{diagnosis.whatIsHappening}</CardTitle>
              </CardHeader>

              <CardContent className="px-6 pb-6">
                <div className="grid lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2 space-y-5">
                    {/* Why */}
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-semibold mb-2">
                        <Target className="w-4 h-4 text-muted-foreground" />
                        Why it's happening
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {diagnosis.whyItIsHappening}
                      </p>
                    </div>

                    {/* Impact + Evidence */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="bg-amber-500/8 border border-amber-500/20 p-4 rounded-xl">
                        <div className="flex items-center gap-1.5 mb-2">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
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
                  <div className="bg-primary/5 border border-primary/15 rounded-xl p-5 flex flex-col">
                    <div className="flex items-center gap-1.5 mb-3">
                      <Lightbulb className="w-4 h-4 text-primary" />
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
                          {diagnosis.supportingActions.map((action, i) => (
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
          title="No diagnoses available"
          description="We haven't generated any deep diagnoses yet. Connect a data source and detect leaks to begin."
        />
      )}
    </div>
  );
}
