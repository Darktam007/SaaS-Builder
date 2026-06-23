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
import { AlertTriangle, Plus, ChevronRight, Activity } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Leaks() {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  
  const queryParams = severityFilter !== 'all' ? { severity: severityFilter as any } : undefined;
  
  const { data: leaks, isLoading } = useGetLeaks(queryParams, {
    query: {
      queryKey: ['getLeaks', queryParams] as any
    }
  });
  
  const updateLeak = useUpdateLeak();

  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case 'critical': return 'bg-destructive text-destructive-foreground border-destructive';
      case 'high': return 'bg-amber-500 text-white border-amber-500';
      case 'medium': return 'bg-yellow-400 text-yellow-950 border-yellow-400';
      case 'low': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-primary text-primary-foreground';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Revenue Leaks</h2>
          <p className="text-muted-foreground">Identify and prioritize areas where your business is losing money.</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" /> New Leak
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-4">
        <Tabs value={severityFilter} onValueChange={setSeverityFilter} className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="critical">Critical</TabsTrigger>
            <TabsTrigger value="high">High</TabsTrigger>
            <TabsTrigger value="medium">Medium</TabsTrigger>
            <TabsTrigger value="low">Low</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : leaks && leaks.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {leaks.map((leak) => (
            <Card key={leak.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="capitalize">
                    {leak.leakType.replace(/_/g, ' ')}
                  </Badge>
                  <Badge className={getSeverityColor(leak.severity)}>
                    {leak.severity}
                  </Badge>
                </div>
                <CardTitle className="text-xl">{leak.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground mb-6 line-clamp-2">
                  {leak.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-destructive/5 p-3 rounded-lg border border-destructive/10">
                    <span className="block text-xs font-medium text-destructive mb-1 uppercase tracking-wider">Revenue Loss</span>
                    <span className="text-2xl font-bold text-destructive">{formatCurrency(leak.revenueLossEstimate)}</span>
                  </div>
                  <div className="bg-muted p-3 rounded-lg border border-border">
                    <div className="flex justify-between items-center mb-1">
                      <span className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">AI Confidence</span>
                      <span className="text-xs font-bold">{leak.confidenceScore}%</span>
                    </div>
                    <Progress value={leak.confidenceScore} className="h-2 mt-2" />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-4">
                  <span className="text-sm font-medium">Status</span>
                  <Select 
                    value={leak.status} 
                    onValueChange={(val) => updateLeak.mutate({ id: leak.id, data: { status: val as any } })}
                  >
                    <SelectTrigger className="w-[140px] h-8 text-xs">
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
              <CardFooter className="pt-0 pb-4 px-6">
                <Link href={`/diagnoses`} className="w-full">
                  <Button variant="secondary" className="w-full justify-between">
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
          description="We couldn't find any revenue leaks matching your criteria. Your funnel is looking healthy!"
        />
      )}
    </div>
  );
}