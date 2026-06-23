import React, { useState } from "react";
import { useGetIntegrations, useCreateIntegration, useUpdateIntegration, useDeleteIntegration } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Loader2, CheckCircle2, AlertCircle, Wifi, WifiOff, RefreshCw,
  ChevronRight, Shield, Database, Zap, ArrowRight, Link2, Settings2,
  Pause, Play, LogOut, RotateCcw, SwitchCamera, Check
} from "lucide-react";

type FlowStep = "idle" | "connect-modal" | "oauth-loading" | "account-select" | "syncing" | "success" | "manage" | "error";

interface Platform {
  id: string;
  name: string;
  shortName: string;
  color: string;
  gradient: string;
  description: string;
  dataTypes: string[];
  accounts: { id: string; name: string; type: string }[];
  icon: React.ReactNode;
}

const PlatformIcon = ({ name, color, gradient }: { name: string; color: string; gradient: string }) => (
  <div className={`w-11 h-11 rounded-xl ${gradient} flex items-center justify-center text-white font-bold text-base shadow-md shrink-0`}>
    {name}
  </div>
);

const PLATFORMS: Platform[] = [
  {
    id: "meta_ads",
    name: "Meta Ads",
    shortName: "M",
    color: "bg-blue-600",
    gradient: "bg-gradient-to-br from-blue-500 to-blue-700",
    description: "Facebook & Instagram ad campaigns, spend data, and conversion tracking.",
    dataTypes: ["Ad spend", "Campaign performance", "Audience data", "Conversion events"],
    accounts: [
      { id: "act_1", name: "Main Business Account", type: "Ad Account" },
      { id: "act_2", name: "Brand Store Account", type: "Ad Account" },
    ],
    icon: <span>M</span>,
  },
  {
    id: "google_ads",
    name: "Google Ads",
    shortName: "G",
    color: "bg-red-500",
    gradient: "bg-gradient-to-br from-red-400 to-red-600",
    description: "Search, display, and shopping campaigns with full performance metrics.",
    dataTypes: ["Search campaigns", "Display campaigns", "Shopping ads", "Keyword performance"],
    accounts: [
      { id: "gads_1", name: "Primary Account (ID: 123-456-7890)", type: "Account" },
    ],
    icon: <span>G</span>,
  },
  {
    id: "tiktok_ads",
    name: "TikTok Ads",
    shortName: "T",
    color: "bg-neutral-900",
    gradient: "bg-gradient-to-br from-neutral-700 to-neutral-900",
    description: "TikTok for Business campaigns, video performance, and ROI tracking.",
    dataTypes: ["Video ads", "Spark ads", "Campaign analytics", "Audience insights"],
    accounts: [
      { id: "tt_1", name: "Business Manager (Main)", type: "TikTok Business" },
    ],
    icon: <span>T</span>,
  },
  {
    id: "google_analytics",
    name: "Google Analytics",
    shortName: "GA",
    color: "bg-amber-500",
    gradient: "bg-gradient-to-br from-amber-400 to-orange-500",
    description: "Website traffic, user behavior, funnel analysis, and goal tracking.",
    dataTypes: ["Sessions & users", "Funnel drop-offs", "Goal completions", "Page analytics"],
    accounts: [
      { id: "ga_1", name: "Main Website (GA4)", type: "Property" },
      { id: "ga_2", name: "Store Subdomain (GA4)", type: "Property" },
      { id: "ga_3", name: "Mobile App", type: "App Property" },
    ],
    icon: <span>GA</span>,
  },
  {
    id: "stripe",
    name: "Stripe",
    shortName: "S",
    color: "bg-indigo-500",
    gradient: "bg-gradient-to-br from-indigo-500 to-indigo-700",
    description: "Payment processing, revenue metrics, churn, and subscription analytics.",
    dataTypes: ["Revenue data", "Failed payments", "Subscription churn", "Refund rates"],
    accounts: [
      { id: "str_1", name: "Live Mode (Primary Business)", type: "Stripe Account" },
    ],
    icon: <span>S</span>,
  },
  {
    id: "paystack",
    name: "Paystack",
    shortName: "P",
    color: "bg-cyan-600",
    gradient: "bg-gradient-to-br from-cyan-500 to-cyan-700",
    description: "African payment gateway with transaction data and revenue analytics.",
    dataTypes: ["Transaction data", "Success rates", "Revenue flows", "Customer data"],
    accounts: [
      { id: "ps_1", name: "Main Business Account", type: "Paystack" },
    ],
    icon: <span>P</span>,
  },
  {
    id: "shopify",
    name: "Shopify",
    shortName: "Sh",
    color: "bg-green-600",
    gradient: "bg-gradient-to-br from-green-500 to-green-700",
    description: "E-commerce store metrics, sales data, cart abandonment, and inventory.",
    dataTypes: ["Orders & revenue", "Cart abandonment", "Product performance", "Customer LTV"],
    accounts: [
      { id: "sh_1", name: "mystore.myshopify.com", type: "Store" },
    ],
    icon: <span>Sh</span>,
  },
  {
    id: "woocommerce",
    name: "WooCommerce",
    shortName: "W",
    color: "bg-purple-600",
    gradient: "bg-gradient-to-br from-purple-500 to-purple-700",
    description: "WordPress e-commerce plugin with full sales and customer analytics.",
    dataTypes: ["Sales reports", "Product analytics", "Customer insights", "Refund tracking"],
    accounts: [
      { id: "woo_1", name: "yourstore.com (WordPress)", type: "WooCommerce Store" },
    ],
    icon: <span>W</span>,
  },
  {
    id: "hubspot",
    name: "HubSpot",
    shortName: "H",
    color: "bg-orange-500",
    gradient: "bg-gradient-to-br from-orange-400 to-orange-600",
    description: "CRM data, deal pipeline, lead scoring, and marketing automation metrics.",
    dataTypes: ["CRM contacts", "Deal pipeline", "Marketing analytics", "Email campaigns"],
    accounts: [
      { id: "hs_1", name: "Main HubSpot Portal", type: "Marketing Hub" },
    ],
    icon: <span>H</span>,
  },
];

const SYNC_STEPS = [
  { label: "Authenticating connection", duration: 1200 },
  { label: "Fetching historical data (last 90 days)", duration: 1800 },
  { label: "Processing & normalizing datasets", duration: 1500 },
  { label: "Building insights engine", duration: 1200 },
  { label: "Activating real-time sync", duration: 900 },
];

export default function Integrations() {
  const { data: integrations, isLoading, refetch } = useGetIntegrations({
    query: { queryKey: ["getIntegrations"] as any },
  });

  const createIntegration = useCreateIntegration();
  const updateIntegration = useUpdateIntegration();
  const deleteIntegration = useDeleteIntegration();

  const [flowStep, setFlowStep] = useState<FlowStep>("idle");
  const [activePlatform, setActivePlatform] = useState<Platform | null>(null);
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncStepIndex, setSyncStepIndex] = useState(0);
  const [managedIntegration, setManagedIntegration] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const getIntegration = (platformId: string) =>
    integrations?.find((i) => i.platform === platformId);

  const startConnect = (platform: Platform) => {
    setActivePlatform(platform);
    setSelectedAccounts([platform.accounts[0]?.id ?? ""]);
    setFlowStep("connect-modal");
  };

  const handleOAuth = () => {
    setFlowStep("oauth-loading");
    setTimeout(() => {
      setFlowStep("account-select");
    }, 2000);
  };

  const toggleAccount = (id: string) => {
    setSelectedAccounts((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleConfirmSelection = async () => {
    setFlowStep("syncing");
    setSyncProgress(0);
    setSyncStepIndex(0);

    let elapsed = 0;
    const total = SYNC_STEPS.reduce((s, st) => s + st.duration, 0);

    for (let i = 0; i < SYNC_STEPS.length; i++) {
      setSyncStepIndex(i);
      const step = SYNC_STEPS[i];
      const stepStart = Date.now();
      await new Promise<void>((resolve) => {
        const interval = setInterval(() => {
          const stepElapsed = Date.now() - stepStart;
          const overallElapsed = elapsed + stepElapsed;
          setSyncProgress(Math.min(99, Math.round((overallElapsed / total) * 100)));
          if (stepElapsed >= step.duration) {
            clearInterval(interval);
            resolve();
          }
        }, 50);
      });
      elapsed += step.duration;
    }

    setSyncProgress(100);
    await createIntegration.mutateAsync({
      data: {
        platform: activePlatform!.id as any,
        accountName: activePlatform!.accounts.find((a) => selectedAccounts.includes(a.id))?.name ?? "Main Account",
      },
    });
    await refetch();
    setFlowStep("success");
  };

  const handleManage = (platform: Platform) => {
    const integration = getIntegration(platform.id);
    setActivePlatform(platform);
    setManagedIntegration(integration);
    setFlowStep("manage");
  };

  const handleManageAction = async (action: string) => {
    if (!managedIntegration) return;
    setActionLoading(action);
    await new Promise((r) => setTimeout(r, 1200));

    if (action === "disconnect") {
      await deleteIntegration.mutateAsync({ id: managedIntegration.id.toString() });
      await refetch();
      setFlowStep("idle");
    } else if (action === "pause") {
      await updateIntegration.mutateAsync({ id: managedIntegration.id.toString(), data: { status: "paused" } as any });
      await refetch();
      setManagedIntegration({ ...managedIntegration, status: "paused" });
    } else if (action === "resume") {
      await updateIntegration.mutateAsync({ id: managedIntegration.id.toString(), data: { status: "connected" } as any });
      await refetch();
      setManagedIntegration({ ...managedIntegration, status: "connected" });
    } else if (action === "reconnect") {
      setFlowStep("connect-modal");
    }
    setActionLoading(null);
  };

  const closeFlow = () => {
    setFlowStep("idle");
    setActivePlatform(null);
    setSelectedAccounts([]);
    setSyncProgress(0);
    setSyncStepIndex(0);
    setManagedIntegration(null);
    setActionLoading(null);
  };

  const connectedCount = integrations?.filter((i) => i.status === "connected").length ?? 0;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Integrations Hub</h2>
          <p className="text-muted-foreground mt-1">
            Connect your data sources to enable AI-powered revenue intelligence.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-muted/50 rounded-lg px-4 py-2 border border-border shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium">{connectedCount} Active</span>
          </div>
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm text-muted-foreground">{PLATFORMS.length - connectedCount} Available</span>
        </div>
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
        <Shield className="w-5 h-5 text-primary mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-medium text-primary">All integrations use secure OAuth authentication</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            We never store your credentials. Data is encrypted in transit and at rest. Read-only access only.
          </p>
        </div>
      </div>

      {/* Platform Grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(9)].map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PLATFORMS.map((platform) => {
            const integration = getIntegration(platform.id);
            const status = integration?.status ?? "disconnected";
            const isConnected = status === "connected";
            const isPaused = status === "paused";
            const isError = status === "error";

            return (
              <Card
                key={platform.id}
                className={`flex flex-col transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
                  isConnected ? "border-green-500/30 bg-green-500/[0.02]" :
                  isError ? "border-destructive/30" : ""
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <PlatformIcon
                      name={platform.shortName}
                      color={platform.color}
                      gradient={platform.gradient}
                    />
                    <StatusBadge status={status} />
                  </div>
                  <div className="mt-3">
                    <CardTitle className="text-base">{platform.name}</CardTitle>
                    <CardDescription className="text-xs mt-1 line-clamp-2">
                      {platform.description}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col gap-4">
                  {integration ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Database className="w-3.5 h-3.5" />
                        <span>{integration.accountName}</span>
                      </div>
                      {integration.lastSync && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Synced {new Date(integration.lastSync).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs">
                        <Zap className="w-3.5 h-3.5 text-primary" />
                        <span className="text-muted-foreground">Data health:</span>
                        <span className={`font-medium ${integration.dataHealth === "good" ? "text-green-600" : "text-amber-500"}`}>
                          {integration.dataHealth === "good" ? "Excellent" : integration.dataHealth}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {platform.dataTypes.slice(0, 3).map((dt) => (
                        <div key={dt} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="w-1 h-1 rounded-full bg-muted-foreground/50 shrink-0" />
                          {dt}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto">
                    {isConnected || isPaused ? (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs cursor-pointer transition-all duration-150 active:scale-95"
                          onClick={() => handleManage(platform)}
                        >
                          <Settings2 className="w-3.5 h-3.5 mr-1.5" />
                          Manage
                        </Button>
                        {isPaused && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className="flex-1 text-xs cursor-pointer transition-all duration-150 active:scale-95"
                            onClick={() => {
                              setActivePlatform(platform);
                              setManagedIntegration(integration);
                              handleManageAction("resume");
                            }}
                          >
                            <Play className="w-3.5 h-3.5 mr-1.5" />
                            Resume
                          </Button>
                        )}
                      </div>
                    ) : isError ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs text-destructive border-destructive/30 hover:bg-destructive/10 cursor-pointer transition-all duration-150 active:scale-95"
                        onClick={() => startConnect(platform)}
                      >
                        <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                        Reconnect
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="w-full text-xs cursor-pointer transition-all duration-150 hover:opacity-90 active:scale-95"
                        onClick={() => startConnect(platform)}
                      >
                        <Link2 className="w-3.5 h-3.5 mr-1.5" />
                        Connect
                        <ArrowRight className="w-3 h-3 ml-auto" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ─── FLOW DIALOG ─── */}
      <Dialog open={flowStep !== "idle"} onOpenChange={(open) => { if (!open && flowStep !== "syncing") closeFlow(); }}>
        <DialogContent className="sm:max-w-lg">

          {/* STEP: Connect Modal */}
          {flowStep === "connect-modal" && activePlatform && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  <PlatformIcon name={activePlatform.shortName} color={activePlatform.color} gradient={activePlatform.gradient} />
                  <div>
                    <DialogTitle className="text-xl">Connect {activePlatform.name}</DialogTitle>
                    <DialogDescription className="mt-0.5">
                      Securely connect your account via OAuth
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <p className="text-sm text-muted-foreground">{activePlatform.description}</p>

                <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Data we'll access</p>
                  {activePlatform.dataTypes.map((dt) => (
                    <div key={dt} className="flex items-center gap-2.5 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                      {dt}
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-2.5 rounded-lg bg-primary/5 border border-primary/15 px-3 py-2.5">
                  <Shield className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Read-only access.</span> We never modify your data or make changes to your accounts.
                  </p>
                </div>
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button variant="outline" className="cursor-pointer transition-all duration-150 active:scale-95" onClick={closeFlow}>Cancel</Button>
                <Button className="cursor-pointer transition-all duration-150 hover:opacity-90 active:scale-95" onClick={handleOAuth}>
                  Continue with {activePlatform.name}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </DialogFooter>
            </>
          )}

          {/* STEP: OAuth Loading */}
          {flowStep === "oauth-loading" && activePlatform && (
            <>
              <DialogHeader>
                <DialogTitle>Redirecting to {activePlatform.name}</DialogTitle>
                <DialogDescription>Authenticating your account securely…</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col items-center gap-6 py-10">
                <div className="relative">
                  <div className={`w-16 h-16 rounded-2xl ${activePlatform.gradient} flex items-center justify-center text-white text-2xl font-bold shadow-lg`}>
                    {activePlatform.shortName}
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium">Waiting for {activePlatform.name} authentication…</p>
                  <p className="text-xs text-muted-foreground">A login window would open in production</p>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-primary rounded-full animate-[progress_2s_ease-in-out_forwards]" style={{ width: "100%", animation: "growWidth 2s ease-in-out forwards" }} />
                </div>
              </div>
            </>
          )}

          {/* STEP: Account Selection */}
          {flowStep === "account-select" && activePlatform && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium text-green-600">Authentication Successful</span>
                </div>
                <DialogTitle>Select {activePlatform.name} Account</DialogTitle>
                <DialogDescription>
                  Choose which account{activePlatform.accounts.length > 1 ? "s" : ""} to connect for revenue analysis.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 py-2">
                {activePlatform.accounts.map((account) => {
                  const selected = selectedAccounts.includes(account.id);
                  return (
                    <button
                      key={account.id}
                      onClick={() => toggleAccount(account.id)}
                      className={`w-full flex items-center gap-3 p-4 rounded-lg border-2 text-left transition-all duration-150 cursor-pointer ${
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-border/80 hover:bg-muted/30 active:scale-[0.99]"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${
                        selected ? "border-primary bg-primary" : "border-muted-foreground/30"
                      }`}>
                        {selected && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{account.name}</p>
                        <p className="text-xs text-muted-foreground">{account.type}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  className="cursor-pointer transition-all duration-150 active:scale-95"
                  onClick={closeFlow}
                >
                  Cancel
                </Button>
                <Button
                  disabled={selectedAccounts.length === 0}
                  className="cursor-pointer transition-all duration-150 hover:opacity-90 active:scale-95"
                  onClick={handleConfirmSelection}
                >
                  Confirm Selection
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </DialogFooter>
            </>
          )}

          {/* STEP: Syncing */}
          {flowStep === "syncing" && activePlatform && (
            <>
              <DialogHeader>
                <DialogTitle>Syncing your data</DialogTitle>
                <DialogDescription>
                  Please wait while we pull and process your {activePlatform.name} data…
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{SYNC_STEPS[syncStepIndex]?.label}</span>
                    <span className="text-muted-foreground">{syncProgress}%</span>
                  </div>
                  <Progress value={syncProgress} className="h-2" />
                </div>
                <div className="space-y-3">
                  {SYNC_STEPS.map((step, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        i < syncStepIndex ? "bg-green-500" :
                        i === syncStepIndex ? "bg-primary" :
                        "bg-muted"
                      }`}>
                        {i < syncStepIndex ? (
                          <Check className="w-3 h-3 text-white" />
                        ) : i === syncStepIndex ? (
                          <Loader2 className="w-3 h-3 text-white animate-spin" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                        )}
                      </div>
                      <span className={`text-sm transition-all duration-300 ${
                        i < syncStepIndex ? "text-muted-foreground line-through" :
                        i === syncStepIndex ? "font-medium" :
                        "text-muted-foreground/50"
                      }`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* STEP: Success */}
          {flowStep === "success" && activePlatform && (
            <>
              <DialogHeader>
                <DialogTitle className="sr-only">Connection Successful</DialogTitle>
                <DialogDescription className="sr-only">Your account is now connected</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col items-center gap-5 py-6 text-center">
                <div className="relative">
                  <div className={`w-20 h-20 rounded-2xl ${activePlatform.gradient} flex items-center justify-center text-white text-3xl font-bold shadow-lg`}>
                    {activePlatform.shortName}
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1.5 shadow-md">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold">Connection Successful!</h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    {activePlatform.name} is now live and feeding your AI engine.
                  </p>
                </div>
                <div className="w-full grid grid-cols-3 gap-3">
                  {[
                    { icon: Database, label: "Data sources", value: "Active" },
                    { icon: RefreshCw, label: "Real-time sync", value: "Enabled" },
                    { icon: Zap, label: "AI analysis", value: "Running" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="rounded-lg border border-border bg-muted/30 p-3">
                      <Icon className="w-4 h-4 text-primary mb-2 mx-auto" />
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-xs font-semibold text-green-600">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
              <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button variant="outline" className="cursor-pointer transition-all duration-150 active:scale-95" onClick={closeFlow}>
                  View Integrations
                </Button>
                <Button
                  className="cursor-pointer transition-all duration-150 hover:opacity-90 active:scale-95"
                  onClick={() => { window.location.href = "/dashboard"; }}
                >
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </DialogFooter>
            </>
          )}

          {/* STEP: Manage */}
          {flowStep === "manage" && activePlatform && managedIntegration && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  <PlatformIcon name={activePlatform.shortName} color={activePlatform.color} gradient={activePlatform.gradient} />
                  <div>
                    <DialogTitle className="text-xl">Manage {activePlatform.name}</DialogTitle>
                    <DialogDescription className="mt-0.5">
                      {managedIntegration.accountName}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-2">
                {/* Status */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Connection Status</p>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={managedIntegration.status} />
                    </div>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Data Health</p>
                    <p className="text-sm font-semibold text-green-600 capitalize">{managedIntegration.dataHealth === "good" ? "Excellent" : managedIntegration.dataHealth}</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Last Sync</p>
                    <p className="text-xs font-medium">
                      {managedIntegration.lastSync
                        ? new Date(managedIntegration.lastSync).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
                        : "Never"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Sync Mode</p>
                    <p className="text-xs font-medium">{managedIntegration.status === "paused" ? "Paused" : "Real-time"}</p>
                  </div>
                </div>

                <Separator />

                {/* Actions */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</p>

                  {managedIntegration.status === "connected" ? (
                    <ActionButton
                      icon={<Pause className="w-4 h-4" />}
                      label="Pause Sync"
                      desc="Stop data ingestion — historical data is preserved"
                      loading={actionLoading === "pause"}
                      onClick={() => handleManageAction("pause")}
                    />
                  ) : (
                    <ActionButton
                      icon={<Play className="w-4 h-4" />}
                      label="Resume Sync"
                      desc="Restart data ingestion and re-sync recent updates"
                      loading={actionLoading === "resume"}
                      onClick={() => handleManageAction("resume")}
                    />
                  )}

                  <ActionButton
                    icon={<RotateCcw className="w-4 h-4" />}
                    label="Reconnect Account"
                    desc="Re-authorize via OAuth if your token expired"
                    loading={actionLoading === "reconnect"}
                    onClick={() => handleManageAction("reconnect")}
                  />

                  <ActionButton
                    icon={<SwitchCamera className="w-4 h-4" />}
                    label="Switch Account"
                    desc="Connect to a different account or property"
                    loading={actionLoading === "switch"}
                    onClick={() => { closeFlow(); setTimeout(() => startConnect(activePlatform), 100); }}
                  />

                  <ActionButton
                    icon={<LogOut className="w-4 h-4 text-destructive" />}
                    label="Disconnect Integration"
                    desc="Remove connection — sync pipeline is deleted, historical data kept"
                    loading={actionLoading === "disconnect"}
                    onClick={() => handleManageAction("disconnect")}
                    variant="destructive"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" className="cursor-pointer transition-all duration-150 active:scale-95" onClick={closeFlow}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes growWidth {
          from { width: 0% }
          to { width: 100% }
        }
      `}</style>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string; dot: string }> = {
    connected: { label: "Active", className: "bg-green-500/10 text-green-600 border-green-500/20", dot: "bg-green-500" },
    paused: { label: "Paused", className: "bg-amber-500/10 text-amber-600 border-amber-500/25", dot: "bg-amber-500" },
    error: { label: "Error", className: "bg-destructive/10 text-destructive border-destructive/20", dot: "bg-destructive" },
    disconnected: { label: "Disconnected", className: "bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground/40" },
  };
  const cfg = map[status] ?? map.disconnected;
  return (
    <Badge variant="outline" className={`${cfg.className} flex items-center gap-1.5 text-xs`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot} ${status === "connected" ? "animate-pulse" : ""}`} />
      {cfg.label}
    </Badge>
  );
}

function ActionButton({
  icon, label, desc, loading, onClick, variant = "default",
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  loading: boolean;
  onClick: () => void;
  variant?: "default" | "destructive";
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        variant === "destructive"
          ? "border-destructive/20 hover:bg-destructive/5 active:scale-[0.99]"
          : "border-border hover:bg-muted/50 active:scale-[0.99]"
      }`}
    >
      <div className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
        variant === "destructive" ? "bg-destructive/10" : "bg-muted"
      }`}>
        {loading ? <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /> : icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${variant === "destructive" ? "text-destructive" : ""}`}>{label}</p>
        <p className="text-xs text-muted-foreground truncate">{desc}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
    </button>
  );
}
