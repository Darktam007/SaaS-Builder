import React, { useState } from "react";
import { useGetImpactSummary, useGetImpactRecords, useCreateImpactRecord } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, ArrowUpRight, Plus, Activity, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const CHART_DATA = [
  { month: "Jan", revenue: 4000 },
  { month: "Feb", revenue: 7500 },
  { month: "Mar", revenue: 12000 },
  { month: "Apr", revenue: 22000 },
  { month: "May", revenue: 38000 },
  { month: "Jun", revenue: 47200 },
];

export default function Impact() {
  const { data: summary, isLoading: summaryLoading } = useGetImpactSummary({
    query: { queryKey: ["getImpactSummary"] as any },
  });
  const { data: records, isLoading: recordsLoading } = useGetImpactRecords({
    query: { queryKey: ["getImpactRecords"] as any },
  });
  const [isLogOpen, setIsLogOpen] = useState(false);
  const createRecord = useCreateImpactRecord();

  const [form, setForm] = useState({
    metricName: "",
    beforeValue: "",
    afterValue: "",
    revenueRecovered: "",
  });

  const handleLog = async () => {
    if (!form.metricName) return;
    await createRecord.mutateAsync({
      data: {
        metricName: form.metricName,
        beforeValue: Number(form.beforeValue) || 0,
        afterValue: Number(form.afterValue) || 0,
        unit: "%",
        revenueRecovered: Number(form.revenueRecovered) || 0,
      },
    });
    setIsLogOpen(false);
    setForm({ metricName: "", beforeValue: "", afterValue: "", revenueRecovered: "" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Impact Tracking</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Measure the financial return of every revenue leak you fix.
          </p>
        </div>
        <Button size="sm" onClick={() => setIsLogOpen(true)}>
          <Plus className="w-4 h-4" /> Log Impact
        </Button>
      </div>

      {/* Summary Stats */}
      {summaryLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : summary && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-green-500/5 border-green-500/20">
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-700 dark:text-green-400 mb-2">
                Total Recovered
              </p>
              <h3 className="text-3xl font-extrabold text-green-600 tabular-nums">
                {fmt(summary.totalRevenueRecovered)}
              </h3>
            </CardContent>
          </Card>
          {[
            { label: "Conversion Lift", value: `+${summary.conversionImprovement}%` },
            { label: "Campaign Lift", value: `+${summary.campaignImprovement}%` },
            { label: "ROI Improvement", value: `+${summary.roiImprovement}%` },
          ].map(({ label, value }) => (
            <Card key={label}>
              <CardContent className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{label}</p>
                <h3 className="text-3xl font-extrabold tabular-nums flex items-center gap-1">
                  {value}
                  <ArrowUpRight className="w-5 h-5 text-green-500" />
                </h3>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Chart + Records */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 pt-5 px-6">
            <CardTitle className="text-base font-semibold">Cumulative Revenue Recovered</CardTitle>
            <CardDescription className="text-xs">Monthly progression of recovered revenue</CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-5">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={CHART_DATA} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="recoveryGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    tickFormatter={(v) => `$${v / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    itemStyle={{ color: "hsl(var(--foreground))" }}
                    formatter={(v: number) => [fmt(v), "Recovered"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.5}
                    fill="url(#recoveryGradient)"
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-base font-semibold">Recent Impact Records</CardTitle>
            <CardDescription className="text-xs">Before → after metric improvements</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {recordsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
              </div>
            ) : records && records.length > 0 ? (
              <div className="space-y-3">
                {records.map((record) => (
                  <div
                    key={record.id}
                    className="p-3.5 rounded-xl bg-muted/40 border border-border hover:bg-muted/60 transition-colors duration-150"
                  >
                    <h4 className="font-semibold text-sm mb-2">{record.metricName}</h4>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground tabular-nums">
                          {record.beforeValue}{record.unit}
                        </span>
                        <ArrowRight className="w-3 h-3 text-muted-foreground" />
                        <span className="font-bold text-green-600 tabular-nums">
                          {record.afterValue}{record.unit}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-green-600">
                        +{fmt(record.revenueRecovered)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-3">
                <Activity className="w-9 h-9 opacity-20" />
                <div>
                  <p className="text-sm font-medium">No impact logged yet</p>
                  <p className="text-xs mt-1">Track before/after metrics as you fix leaks.</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setIsLogOpen(true)}>
                  <Plus className="w-3.5 h-3.5" /> Log First Impact
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Log Impact Dialog */}
      <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Log Impact Record</DialogTitle>
            <DialogDescription>
              Record a before/after metric to measure how much revenue a fix recovered.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Metric Name</Label>
              <Input
                value={form.metricName}
                onChange={(e) => setForm({ ...form, metricName: e.target.value })}
                placeholder="e.g. Checkout Conversion Rate"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Before Value</Label>
                <Input
                  type="number"
                  value={form.beforeValue}
                  onChange={(e) => setForm({ ...form, beforeValue: e.target.value })}
                  placeholder="2.4"
                />
              </div>
              <div className="space-y-1.5">
                <Label>After Value</Label>
                <Input
                  type="number"
                  value={form.afterValue}
                  onChange={(e) => setForm({ ...form, afterValue: e.target.value })}
                  placeholder="3.8"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Revenue Recovered ($)</Label>
              <Input
                type="number"
                value={form.revenueRecovered}
                onChange={(e) => setForm({ ...form, revenueRecovered: e.target.value })}
                placeholder="12500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLogOpen(false)}>Cancel</Button>
            <Button onClick={handleLog} disabled={!form.metricName || createRecord.isPending}>
              {createRecord.isPending ? "Saving…" : "Save Impact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
