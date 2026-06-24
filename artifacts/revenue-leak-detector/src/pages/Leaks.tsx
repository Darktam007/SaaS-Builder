import React, { useState } from "react";
import { Link } from "wouter";
import { useGetLeaks, useUpdateLeak } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Plus, ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SEVERITY_DOT: Record<string, string> = {
  critical: "bg-destructive",
  high: "bg-amber-500",
  medium: "bg-yellow-400",
  low: "bg-muted-foreground/40",
};

const SEVERITY_BADGE: Record<string, string> = {
  critical: "bg-destructive text-destructive-foreground border-destructive",
  high: "bg-amber-500 text-white border-amber-500",
  medium: "bg-yellow-400 text-yellow-950 border-yellow-400",
  low: "bg-muted text-muted-foreground border-border",
};

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function Leaks() {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const queryParams = severityFilter !== "all" ? { severity: severityFilter as any } : undefined;

  const { data: leaks, isLoading } = useGetLeaks(queryParams, {
    query: { queryKey: ["getLeaks", queryParams] as any },
  });

  const updateLeak = useUpdateLeak();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Revenue Leaks</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Identify and prioritize where your business is losing money.
          </p>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4" /> New Leak
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="border-b border-border pb-4">
        <Tabs value={severityFilter} onValueChange={setSeverityFilter}>
          <TabsList className="h-9">
            <TabsTrigger value="all" className="text-xs px-3">All</TabsTrigger>
            {["critical", "high", "medium", "low"].map((s) => (
              <TabsTrigger key={s} value={s} className="text-xs px-3 flex items-center gap-1.5 capitalize">
                <span className={`w-1.5 h-1.5 rounded-full ${SEVERITY_DOT[s]}`} />
                {s}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Count */}
      {!isLoading && leaks && (
        <p className="text-xs text-muted-foreground -mt-2">
          {leaks.length} leak{leaks.length !== 1 ? "s" : ""} found
          {severityFilter !== "all" && ` · filtered by ${severityFilter}`}
        </p>
      )}

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : leaks && leaks.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-5">
          {leaks.map((leak) => (
            <Card
              key={leak.id}
              className="flex flex-col transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
            >
              <CardHeader className="pb-3 px-5 pt-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <Badge variant="outline" className="capitalize text-xs">
                    {leak.leakType.replace(/_/g, " ")}
                  </Badge>
                  <Badge className={`shrink-0 text-xs capitalize ${SEVERITY_BADGE[leak.severity] ?? ""}`}>
                    {leak.severity}
                  </Badge>
                </div>
                <CardTitle className="text-lg leading-snug">{leak.title}</CardTitle>
              </CardHeader>

              <CardContent className="flex-1 px-5 pb-4 space-y-5">
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {leak.description}
                </p>

                {/* Metrics row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-destructive/5 border border-destructive/15 p-3.5 rounded-lg">
                    <span className="block text-[10px] font-semibold text-destructive uppercase tracking-wider mb-1">
                      Revenue Loss
                    </span>
                    <span className="text-2xl font-bold text-destructive tabular-nums">
                      {fmt(leak.revenueLossEstimate)}
                    </span>
                  </div>
                  <div className="bg-muted/50 border border-border p-3.5 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        AI Confidence
                      </span>
                      <span className="text-xs font-bold tabular-nums">{leak.confidenceScore}%</span>
                    </div>
                    <Progress value={leak.confidenceScore} className="h-1.5" />
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <span className="text-sm font-medium text-muted-foreground">Status</span>
                  <Select
                    value={leak.status}
                    onValueChange={(val) => updateLeak.mutate({ id: leak.id, data: { status: val as any } })}
                  >
                    <SelectTrigger className="w-[148px] h-8 text-xs cursor-pointer">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>

              <CardFooter className="px-5 pb-5 pt-0">
                <Link href="/diagnoses" className="w-full">
                  <Button variant="secondary" className="w-full justify-between" size="sm">
                    View Diagnosis <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={AlertTriangle}
          title="No leaks found"
          description="No revenue leaks match your current filter. Your funnel looks healthy!"
        />
      )}
    </div>
  );
}
