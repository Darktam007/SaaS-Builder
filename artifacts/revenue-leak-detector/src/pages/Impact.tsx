import React, { useState } from "react";
import { useGetImpactSummary, useGetImpactRecords, useCreateImpactRecord } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, ArrowUpRight, Plus, Activity, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Impact() {
  const { data: summary, isLoading: summaryLoading } = useGetImpactSummary({
    query: { queryKey: ['getImpactSummary'] as any }
  });
  
  const { data: records, isLoading: recordsLoading } = useGetImpactRecords({
    query: { queryKey: ['getImpactRecords'] as any }
  });

  const [isLogOpen, setIsLogOpen] = useState(false);
  const createRecord = useCreateImpactRecord();

  const [formData, setFormData] = useState({
    metricName: "",
    beforeValue: "",
    afterValue: "",
    revenueRecovered: ""
  });

  const handleLog = async () => {
    if (!formData.metricName) return;
    await createRecord.mutateAsync({
      data: {
        metricName: formData.metricName,
        beforeValue: Number(formData.beforeValue) || 0,
        afterValue: Number(formData.afterValue) || 0,
        unit: '%',
        revenueRecovered: Number(formData.revenueRecovered) || 0
      }
    });
    setIsLogOpen(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  };

  // Mock chart data
  const chartData = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 7500 },
    { name: 'Mar', revenue: 12000 },
    { name: 'Apr', revenue: 22000 },
    { name: 'May', revenue: 38000 },
    { name: 'Jun', revenue: 47200 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Impact Tracking</h2>
          <p className="text-muted-foreground">Measure the financial return of your fixed revenue leaks.</p>
        </div>
        <Button onClick={() => setIsLogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Log Impact
        </Button>
      </div>

      {summaryLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : summary && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30">
            <CardContent className="p-6">
              <p className="text-sm font-medium text-green-800 dark:text-green-400 mb-1">Total Revenue Recovered</p>
              <h3 className="text-3xl font-bold text-green-600">{formatCurrency(summary.totalRevenueRecovered)}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-muted-foreground mb-1">Conversion Improvement</p>
              <h3 className="text-2xl font-bold flex items-center gap-2">
                +{summary.conversionImprovement}% <ArrowUpRight className="w-5 h-5 text-green-500" />
              </h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-muted-foreground mb-1">Campaign Improvement</p>
              <h3 className="text-2xl font-bold flex items-center gap-2">
                +{summary.campaignImprovement}% <ArrowUpRight className="w-5 h-5 text-green-500" />
              </h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-muted-foreground mb-1">ROI Improvement</p>
              <h3 className="text-2xl font-bold flex items-center gap-2">
                +{summary.roiImprovement}% <ArrowUpRight className="w-5 h-5 text-green-500" />
              </h3>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Cumulative Revenue Recovered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(val) => `$${val/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                    formatter={(val: number) => [formatCurrency(val), 'Revenue']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Impact</CardTitle>
            <CardDescription>Latest metrics improvements</CardDescription>
          </CardHeader>
          <CardContent>
            {recordsLoading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
              </div>
            ) : records && records.length > 0 ? (
              <div className="space-y-4">
                {records.map(record => (
                  <div key={record.id} className="p-4 rounded-lg bg-muted border border-border">
                    <h4 className="font-semibold text-sm mb-2">{record.metricName}</h4>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">{record.beforeValue}{record.unit}</span>
                        <ArrowRight className="w-3 h-3 text-muted-foreground" />
                        <span className="font-bold text-green-600">{record.afterValue}{record.unit}</span>
                      </div>
                      <span className="font-bold text-sm text-foreground">+{formatCurrency(record.revenueRecovered)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground flex flex-col items-center">
                <Activity className="w-8 h-8 mb-2 opacity-20" />
                <p>No impact logged yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Impact</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Metric Name</Label>
              <Input 
                value={formData.metricName}
                onChange={(e) => setFormData({...formData, metricName: e.target.value})}
                placeholder="e.g. Checkout Conversion Rate"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Before Value</Label>
                <Input 
                  type="number"
                  value={formData.beforeValue}
                  onChange={(e) => setFormData({...formData, beforeValue: e.target.value})}
                  placeholder="2.4"
                />
              </div>
              <div className="space-y-2">
                <Label>After Value</Label>
                <Input 
                  type="number"
                  value={formData.afterValue}
                  onChange={(e) => setFormData({...formData, afterValue: e.target.value})}
                  placeholder="3.8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Revenue Recovered ($)</Label>
              <Input 
                type="number"
                value={formData.revenueRecovered}
                onChange={(e) => setFormData({...formData, revenueRecovered: e.target.value})}
                placeholder="12500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLogOpen(false)}>Cancel</Button>
            <Button onClick={handleLog} disabled={!formData.metricName || createRecord.isPending}>
              {createRecord.isPending ? "Saving..." : "Save Impact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}