import React, { useState } from "react";
import { 
  useGetAds, 
  useGetTrendingAds, 
  useAnalyzeAd, 
  useApplyAdStrategy 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Search, Zap, ArrowRight, Flame, BarChart3, 
  CheckCircle2, AlertTriangle, Lightbulb 
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Ads() {
  const [platform, setPlatform] = useState<string>("facebook");
  const [adUrl, setAdUrl] = useState("");
  const [selectedAd, setSelectedAd] = useState<any>(null);
  const [isAnalyzeOpen, setIsAnalyzeOpen] = useState(false);

  const { data: ads, isLoading: adsLoading } = useGetAds({ platform: platform as any }, {
    query: {
      queryKey: ['getAds', { platform }] as any
    }
  });

  const analyzeAd = useAnalyzeAd();
  const applyStrategy = useApplyAdStrategy();

  const handleAnalyze = async () => {
    if (!adUrl) return;
    setIsAnalyzeOpen(true);
    await analyzeAd.mutateAsync({ data: { adUrl } });
  };

  const PlatformIcon = ({ type, className }: { type: string, className?: string }) => {
    if (type === 'facebook') return <div className={`w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs ${className}`}>f</div>;
    if (type === 'tiktok') return <div className={`w-6 h-6 rounded-md bg-black flex items-center justify-center text-white font-bold text-xs ${className}`}>d</div>;
    return <div className={`w-6 h-6 rounded-md bg-gradient-to-tr from-yellow-400 via-red-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs ${className}`}>G</div>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Ad Intelligence</h2>
        <p className="text-muted-foreground">Discover winning creatives and generate high-converting variations.</p>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
            <div className="flex-1 w-full space-y-2">
              <label className="text-sm font-medium">Analyze Any Ad</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Paste ad URL from Facebook Library, TikTok, or YouTube..." 
                  className="pl-9 bg-background"
                  value={adUrl}
                  onChange={(e) => setAdUrl(e.target.value)}
                />
              </div>
            </div>
            <Button onClick={handleAnalyze} disabled={!adUrl || analyzeAd.isPending} className="w-full md:w-auto">
              {analyzeAd.isPending ? "Analyzing..." : "Analyze"} <Zap className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-4">
        <Tabs value={platform} onValueChange={setPlatform} className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger value="facebook">Facebook Ads</TabsTrigger>
            <TabsTrigger value="tiktok">TikTok Ads</TabsTrigger>
            <TabsTrigger value="google">Google Ads</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="flex gap-2 w-full sm:w-auto">
          <Select defaultValue="all">
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Industry" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Industries</SelectItem>
              <SelectItem value="ecommerce">E-Commerce</SelectItem>
              <SelectItem value="saas">SaaS</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Objective" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Objectives</SelectItem>
              <SelectItem value="conversion">Conversion</SelectItem>
              <SelectItem value="lead_gen">Lead Gen</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {adsLoading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <Skeleton key={i} className="h-80 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ads?.map((ad) => (
            <Card key={ad.id} className="overflow-hidden flex flex-col hover:border-primary/50 transition-colors">
              <div className="aspect-video bg-muted relative">
                {ad.thumbnailUrl ? (
                  <img src={ad.thumbnailUrl} alt="Ad Thumbnail" className="w-full h-full object-cover" />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center ${
                    ad.platform === 'facebook' ? 'bg-blue-600/10' : 
                    ad.platform === 'tiktok' ? 'bg-zinc-900/10' : 'bg-red-500/10'
                  }`}>
                    <PlatformIcon type={ad.platform} className="w-12 h-12 text-2xl opacity-50" />
                  </div>
                )}
                <div className="absolute top-2 left-2 flex gap-2">
                  <PlatformIcon type={ad.platform} />
                  {ad.isTrending && (
                    <Badge className="bg-red-500 text-white hover:bg-red-600 border-none">
                      <Flame className="w-3 h-3 mr-1" /> Trending
                    </Badge>
                  )}
                </div>
              </div>
              <CardContent className="p-4 flex-1">
                <div className="flex gap-2 mb-3">
                  <Badge variant="secondary" className="text-[10px] uppercase">{ad.industry}</Badge>
                  <Badge variant="secondary" className="text-[10px] uppercase">{ad.objective}</Badge>
                </div>
                <h4 className="font-semibold text-sm mb-3 line-clamp-2">{ad.headline || 'Untitled Ad Creative'}</h4>
                
                {ad.aiInsight && (
                  <div className="bg-primary/5 border border-primary/10 rounded-md p-3 mb-4">
                    <p className="text-xs italic text-primary flex items-start gap-2">
                      <Lightbulb className="w-3 h-3 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{ad.aiInsight}</span>
                    </p>
                  </div>
                )}
                
                <div className="mt-auto">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-muted-foreground">Engagement Score</span>
                    <span className="text-xs font-bold">{ad.engagementScore}/100</span>
                  </div>
                  <Progress value={ad.engagementScore} className="h-1.5" />
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button variant="outline" className="w-full" onClick={() => setSelectedAd(ad)}>
                  View Breakdown <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Ad Breakdown Dialog */}
      <Dialog open={!!selectedAd} onOpenChange={(open) => !open && setSelectedAd(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedAd && <PlatformIcon type={selectedAd.platform} />}
              Ad Breakdown
            </DialogTitle>
            <DialogDescription>Detailed AI analysis of why this ad works.</DialogDescription>
          </DialogHeader>
          
          {selectedAd && (
            <div className="grid md:grid-cols-2 gap-6 mt-4">
              <div className="space-y-6">
                <div className="aspect-video bg-muted rounded-lg overflow-hidden border border-border">
                   {selectedAd.thumbnailUrl ? (
                    <img src={selectedAd.thumbnailUrl} alt="Ad" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <PlatformIcon type={selectedAd.platform} className="w-16 h-16 opacity-20 text-4xl" />
                    </div>
                  )}
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Headline</h4>
                  <p className="text-sm bg-muted p-3 rounded-md">{selectedAd.headline || 'N/A'}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Ad Copy</h4>
                  <p className="text-sm bg-muted p-3 rounded-md whitespace-pre-wrap">{selectedAd.adCopy || 'No text content available.'}</p>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                    <span className="text-xs text-muted-foreground block mb-1">Creative Quality</span>
                    <span className="text-2xl font-bold text-primary">{selectedAd.creativeQualityScore}</span>
                  </div>
                  <div className="bg-amber-500/5 p-4 rounded-lg border border-amber-500/10">
                    <span className="text-xs text-muted-foreground block mb-1">Engagement</span>
                    <span className="text-2xl font-bold text-amber-600">{selectedAd.engagementScore}</span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><Zap className="w-4 h-4 text-primary"/> Hook Analysis</h4>
                  <p className="text-sm text-muted-foreground">{selectedAd.hookAnalysis || 'Strong visual pattern interrupt in first 3 seconds.'}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500"/> Why It Works</h4>
                  <p className="text-sm text-muted-foreground">{selectedAd.whyItWorks || 'Leverages social proof effectively while highlighting core value proposition.'}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Emotional Triggers</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedAd.emotionalTriggers?.map((tag: string) => (
                      <Badge key={tag} variant="secondary">{tag}</Badge>
                    )) || (
                      <><Badge variant="secondary">Urgency</Badge><Badge variant="secondary">Curiosity</Badge></>
                    )}
                  </div>
                </div>
                
                <Button className="w-full" size="lg" onClick={() => {
                  applyStrategy.mutate({ data: { adId: selectedAd.id } });
                }}>
                  {applyStrategy.isPending ? "Generating Variations..." : "Generate My Variations"}
                </Button>
                
                {applyStrategy.isSuccess && applyStrategy.data && (
                  <div className="mt-4 p-4 border border-green-200 bg-green-50 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">Generated Variations</h4>
                    <ul className="space-y-2 text-sm text-green-900">
                      {applyStrategy.data.hookVariations?.slice(0,2).map((h, i) => (
                        <li key={i} className="flex gap-2"><span className="text-green-600">•</span> {h}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}