import React from "react";
import { useGetActions, useGetActionStats, useUpdateAction } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckSquare, Plus, MoreHorizontal, DollarSign } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const PRIORITY_STYLE: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/25",
  high: "bg-amber-500/10 text-amber-600 border-amber-500/25",
  medium: "bg-yellow-500/10 text-yellow-600 border-yellow-500/25",
  low: "bg-muted text-muted-foreground",
};

const EFFORT_STYLE: Record<string, string> = {
  high: "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-400",
  medium: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-900/30 dark:text-amber-400",
  low: "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-900/30 dark:text-green-400",
};

export default function Actions() {
  const { data: actions, isLoading: actionsLoading } = useGetActions(undefined, {
    query: { queryKey: ["getActions"] as any },
  });
  const { data: stats, isLoading: statsLoading } = useGetActionStats({
    query: { queryKey: ["getActionStats"] as any },
  });
  const updateAction = useUpdateAction();

  const notStarted = actions?.filter((a) => a.status === "not_started") ?? [];
  const inProgress = actions?.filter((a) => a.status === "in_progress") ?? [];
  const completed = actions?.filter((a) => a.status === "completed") ?? [];

  const ActionCard = ({ action }: { action: any }) => (
    <div className="bg-card border border-border rounded-xl p-4 mb-3 shadow-xs hover:shadow-sm hover:-translate-y-px transition-all duration-150 cursor-default group">
      {/* Badges row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1.5">
          {action.isBestNextAction && (
            <Badge className="bg-primary text-primary-foreground border-none text-[10px] px-1.5 py-0 h-4">
              ⭐ Best
            </Badge>
          )}
          <Badge
            variant="outline"
            className={`capitalize text-[10px] px-1.5 py-0 h-4 ${PRIORITY_STYLE[action.priority] ?? ""}`}
          >
            {action.priority}
          </Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1 -mt-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <MoreHorizontal className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Title + desc */}
      <h4 className="font-semibold text-sm leading-snug mb-1.5">{action.title}</h4>
      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-4">{action.description}</p>

      {/* Footer metrics */}
      <div className="flex items-center justify-between border-t border-border pt-3 mb-3">
        <Badge
          variant="outline"
          className={`text-[10px] uppercase font-bold px-1.5 py-0 h-4 ${EFFORT_STYLE[action.effortLevel] ?? ""}`}
        >
          {action.effortLevel} Effort
        </Badge>
        <span className="flex items-center gap-1 text-xs font-bold text-green-600">
          <DollarSign className="w-3 h-3" />
          +{fmt(action.expectedRevenueRecovery)}
        </span>
      </div>

      {/* Status select */}
      <Select
        value={action.status}
        onValueChange={(val) => updateAction.mutate({ id: action.id, data: { status: val as any } })}
      >
        <SelectTrigger className="w-full h-8 text-xs cursor-pointer bg-muted/40 border-transparent hover:border-border hover:bg-muted transition-colors duration-150">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="not_started">Not Started</SelectItem>
          <SelectItem value="in_progress">In Progress</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Action Plan</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Your playbook to fix leaks and recover revenue.</p>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4" /> New Action
        </Button>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <Skeleton className="h-20 w-full rounded-xl" />
      ) : stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total", value: stats.total, className: "" },
            { label: "In Progress", value: stats.inProgress, className: "text-blue-600" },
            { label: "Completed", value: stats.completed, className: "text-green-600" },
            { label: "Expected Recovery", value: fmt(stats.totalExpectedRecovery), className: "text-primary" },
          ].map(({ label, value, className }) => (
            <Card key={label}>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium mb-1.5">{label}</p>
                <p className={`text-2xl font-bold tabular-nums ${className}`}>{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Kanban */}
      {actionsLoading ? (
        <div className="grid md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-9 w-full rounded-lg" />
              {[1, 2].map((j) => <Skeleton key={j} className="h-44 w-full rounded-xl" />)}
            </div>
          ))}
        </div>
      ) : actions && actions.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-5">
          {/* Not Started */}
          <div className="bg-muted/30 border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Not Started</h3>
              <Badge variant="secondary" className="text-xs px-2 py-0.5">{notStarted.length}</Badge>
            </div>
            <div className="space-y-0">
              {notStarted.length > 0 ? notStarted.map((a) => <ActionCard key={a.id} action={a} />) : (
                <p className="text-xs text-muted-foreground text-center py-6">All clear here ✓</p>
              )}
            </div>
          </div>

          {/* In Progress */}
          <div className="bg-blue-500/[0.04] border border-blue-500/15 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">In Progress</h3>
              <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-900/40 text-xs px-2 py-0.5">
                {inProgress.length}
              </Badge>
            </div>
            <div className="space-y-0">
              {inProgress.length > 0 ? inProgress.map((a) => <ActionCard key={a.id} action={a} />) : (
                <p className="text-xs text-muted-foreground text-center py-6">No actions in progress</p>
              )}
            </div>
          </div>

          {/* Completed */}
          <div className="bg-green-500/[0.04] border border-green-500/15 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Completed</h3>
              <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-900/40 text-xs px-2 py-0.5">
                {completed.length}
              </Badge>
            </div>
            <div className="space-y-0">
              {completed.length > 0 ? completed.map((a) => <ActionCard key={a.id} action={a} />) : (
                <p className="text-xs text-muted-foreground text-center py-6">No completed actions yet</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={CheckSquare}
          title="No action plan yet"
          description="Create actions based on your diagnoses to start recovering lost revenue."
          actionLabel="Create First Action"
        />
      )}
    </div>
  );
}
