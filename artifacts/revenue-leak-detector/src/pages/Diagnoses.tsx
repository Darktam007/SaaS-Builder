import React from "react";
import { useGetDiagnoses } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Activity, ArrowRight, BrainCircuit, Lightbulb, Target } from "lucide-react";
import { Link } from "wouter";

export default function Diagnoses() {
  const { data: diagnoses, isLoading } = useGetDiagnoses({
    query: {
      queryKey: ['getDiagnoses'] as any
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">AI Diagnoses</h2>
        <p className="text-muted-foreground">Deep analysis of your revenue leaks and recommended fixes.</p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-[300px] w-full rounded-xl" />)}
        </div>
      ) : diagnoses && diagnoses.length > 0 ? (
        <div className="space-y-6">
          {diagnoses.map((diagnosis) => (
            <Card key={diagnosis.id} className="overflow-hidden">
              <div className="h-1 bg-primary w-full" />
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2 mb-2">
                  <BrainCircuit className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium text-primary">AI Analysis</span>
                </div>
                <CardTitle className="text-2xl">{diagnosis.whatIsHappening}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    <div>
                      <h4 className="flex items-center gap-2 font-semibold text-lg mb-2">
                        <Target className="w-5 h-5 text-muted-foreground" /> Why it's happening
                      </h4>
                      <p className="text-muted-foreground leading-relaxed">
                        {diagnosis.whyItIsHappening}
                      </p>
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-lg">
                        <h5 className="text-amber-700 dark:text-amber-500 font-semibold mb-2">Financial Impact</h5>
                        <p className="text-sm text-amber-900/80 dark:text-amber-200/80">{diagnosis.financialImpact}</p>
                      </div>
                      <div className="bg-muted p-4 rounded-lg">
                        <h5 className="font-semibold mb-2">Supporting Evidence</h5>
                        <p className="text-sm text-muted-foreground">{diagnosis.supportingEvidence}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-primary/5 border border-primary/10 rounded-xl p-5 flex flex-col h-full">
                    <h4 className="flex items-center gap-2 font-semibold text-lg mb-4 text-primary">
                      <Lightbulb className="w-5 h-5" /> Best Next Action
                    </h4>
                    <p className="font-medium mb-4">{diagnosis.bestNextAction}</p>
                    
                    <div className="mt-auto">
                      {diagnosis.supportingActions.length > 0 && (
                        <div className="mb-4">
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Supporting Actions</span>
                          <ul className="space-y-1">
                            {diagnosis.supportingActions.map((action, idx) => (
                              <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span> {action}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <Link href="/actions">
                        <Button className="w-full">Create Action Plan <ArrowRight className="w-4 h-4 ml-2" /></Button>
                      </Link>
                    </div>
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
          description="We haven't generated any deep diagnoses yet. Check back once leaks are detected."
        />
      )}
    </div>
  );
}