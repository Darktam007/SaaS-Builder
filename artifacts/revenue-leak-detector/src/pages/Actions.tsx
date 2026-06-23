import React, { useState } from "react";
import { useGetActions, useGetActionStats, useUpdateAction, useCreateAction } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckSquare, Plus, MoreHorizontal } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";

export default function Actions() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const queryParams = statusFilter !== 'all' ? { status: statusFilter as any } : undefined;
  
  const { data: actions, isLoading: actionsLoading } = useGetActions(queryParams, {
    query: {
      queryKey: ['getActions', queryParams] as any
    }
  });
  
  const { data: stats, isLoading: statsLoading } = useGetActionStats({
    query: {
      queryKey: ['getActionStats'] as any
    }
  });
  
  const updateAction = useUpdateAction();

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'critical': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getEffortColor = (effort: string) => {
    switch(effort) {
      case 'high': return 'border-red-200 text-red-700 bg-red-50';
      case 'medium': return 'border-amber-200 text-amber-700 bg-amber-50';
      case 'low': return 'border-green-200 text-green-700 bg-green-50';
      default: return '';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  // Group actions by status for kanban view if filtering 'all'
  const notStarted = actions?.filter(a => a.status === 'not_started') || [];
  const inProgress = actions?.filter(a => a.status === 'in_progress') || [];
  const completed = actions?.filter(a => a.status === 'completed') || [];

  const ActionCard = ({ action }: { action: any }) => (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2 gap-2">
          <div className="flex flex-wrap gap-2">
            {action.isBestNextAction && (
              <Badge className="bg-primary hover:bg-primary text-primary-foreground border-none">⭐ Best Next</Badge>
            )}
            <Badge variant="outline" className={getPriorityColor(action.priority)}>
              {action.priority} priority
            </Badge>
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-2">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </div>
        
        <h4 className="font-semibold text-[15px] mb-2">{action.title}</h4>
        <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{action.description}</p>
        
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={`text-[10px] uppercase font-bold px-1.5 py-0 ${getEffortColor(action.effortLevel)}`}>
              {action.effortLevel} Effort
            </Badge>
          </div>
          <span className="text-sm font-bold text-green-600">+{formatCurrency(action.expectedRevenueRecovery)}</span>
        </div>
        
        <div className="mt-4">
           <Select 
            value={action.status} 
            onValueChange={(val) => updateAction.mutate({ id: action.id, data: { status: val as any } })}
          >
            <SelectTrigger className="w-full h-8 text-xs bg-muted/50 border-transparent hover:border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Action Plan</h2>
          <p className="text-muted-foreground">Your playbook to fix leaks and recover revenue.</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> New Action
        </Button>
      </div>

      {statsLoading ? (
        <Skeleton className="h-24 w-full rounded-xl" />
      ) : stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm font-medium text-muted-foreground">Total Actions</p>
              <h3 className="text-2xl font-bold">{stats.total}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm font-medium text-muted-foreground">In Progress</p>
              <h3 className="text-2xl font-bold">{stats.inProgress}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm font-medium text-muted-foreground">Completed</p>
              <h3 className="text-2xl font-bold text-green-600">{stats.completed}</h3>
            </CardContent>
          </Card>
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <p className="text-sm font-medium text-primary mb-1">Expected Recovery</p>
              <h3 className="text-2xl font-bold text-primary">{formatCurrency(stats.totalExpectedRecovery)}</h3>
            </CardContent>
          </Card>
        </div>
      )}

      {actionsLoading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : actions && actions.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-6 flex-1 min-h-0">
          {/* Kanban Columns */}
          <div className="flex flex-col bg-muted/30 rounded-xl p-4">
            <h3 className="font-semibold flex items-center justify-between mb-4">
              Not Started <Badge variant="secondary">{notStarted.length}</Badge>
            </h3>
            <div className="flex-1 overflow-y-auto pr-1 pb-4">
              {notStarted.map(action => <ActionCard key={action.id} action={action} />)}
            </div>
          </div>
          
          <div className="flex flex-col bg-muted/30 rounded-xl p-4">
            <h3 className="font-semibold flex items-center justify-between mb-4">
              In Progress <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100">{inProgress.length}</Badge>
            </h3>
            <div className="flex-1 overflow-y-auto pr-1 pb-4">
              {inProgress.map(action => <ActionCard key={action.id} action={action} />)}
            </div>
          </div>
          
          <div className="flex flex-col bg-muted/30 rounded-xl p-4">
            <h3 className="font-semibold flex items-center justify-between mb-4">
              Completed <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100">{completed.length}</Badge>
            </h3>
            <div className="flex-1 overflow-y-auto pr-1 pb-4">
              {completed.map(action => <ActionCard key={action.id} action={action} />)}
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