import React, { useState } from "react";
import { useGetIntegrations, useCreateIntegration, useUpdateIntegration } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

const PLATFORMS = [
  { id: 'meta_ads', name: 'Meta Ads', icon: 'M', color: 'bg-blue-600' },
  { id: 'google_ads', name: 'Google Ads', icon: 'G', color: 'bg-red-500' },
  { id: 'tiktok_ads', name: 'TikTok Ads', icon: 'T', color: 'bg-black dark:bg-zinc-800' },
  { id: 'google_analytics', name: 'Google Analytics', icon: 'GA', color: 'bg-amber-500' },
  { id: 'stripe', name: 'Stripe', icon: 'S', color: 'bg-indigo-500' },
  { id: 'paystack', name: 'Paystack', icon: 'P', color: 'bg-cyan-600' },
  { id: 'shopify', name: 'Shopify', icon: 'Sh', color: 'bg-green-600' },
  { id: 'woocommerce', name: 'WooCommerce', icon: 'W', color: 'bg-purple-600' },
  { id: 'hubspot', name: 'HubSpot', icon: 'H', color: 'bg-orange-500' }
];

export default function Integrations() {
  const { data: integrations, isLoading } = useGetIntegrations({
    query: { queryKey: ['getIntegrations'] as any }
  });

  const createIntegration = useCreateIntegration();
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (platformId: string) => {
    setConnecting(platformId);
    // Simulate OAuth flow
    setTimeout(async () => {
      await createIntegration.mutateAsync({
        data: {
          platform: platformId as any,
          accountName: 'Main Account'
        }
      });
      setConnecting(null);
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'connected': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'error': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'paused': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Integrations Hub</h2>
        <p className="text-muted-foreground">Connect your data sources for AI analysis.</p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PLATFORMS.map((platform) => {
            const integration = integrations?.find(i => i.platform === platform.id);
            const isConnected = integration?.status === 'connected';

            return (
              <Card key={platform.id} className="flex flex-col">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className={`w-10 h-10 rounded-lg ${platform.color} flex items-center justify-center text-white font-bold text-lg mb-2`}>
                      {platform.icon}
                    </div>
                    {integration ? (
                      <Badge variant="outline" className={getStatusColor(integration.status)}>
                        {integration.status}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Disconnected</Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{platform.name}</CardTitle>
                  {integration && <CardDescription>{integration.accountName}</CardDescription>}
                </CardHeader>
                <CardContent className="flex-1">
                  {integration && integration.lastSync && (
                    <div className="text-xs text-muted-foreground">
                      Last sync: {new Date(integration.lastSync).toLocaleString()}
                    </div>
                  )}
                  {!integration && (
                    <p className="text-sm text-muted-foreground">Connect to analyze revenue data.</p>
                  )}
                </CardContent>
                <div className="p-4 pt-0 mt-auto">
                  {integration ? (
                    <Button variant="outline" className="w-full">Configure</Button>
                  ) : (
                    <Button 
                      className="w-full" 
                      onClick={() => handleConnect(platform.id)}
                      disabled={connecting === platform.id}
                    >
                      {connecting === platform.id ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Connecting...</>
                      ) : "Connect"}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!connecting} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md pointer-events-none">
          <DialogHeader>
            <DialogTitle>Connecting to {PLATFORMS.find(p => p.id === connecting)?.name}</DialogTitle>
            <DialogDescription>
              Please wait while we establish a secure connection...
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center py-8">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}