import React, { useState } from "react";
import { useGetCollections, useCreateCollection } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Bookmark, FolderPlus, Lightbulb, Target, Clock, Trophy } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; bg: string; badge: string }> = {
  inspiration: {
    icon: <Lightbulb className="w-5 h-5 text-blue-500" />,
    bg: "bg-blue-50 border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/25",
    badge: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
  },
  competitor_analysis: {
    icon: <Target className="w-5 h-5 text-red-500" />,
    bg: "bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/25",
    badge: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300",
  },
  test_later: {
    icon: <Clock className="w-5 h-5 text-amber-500" />,
    bg: "bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-900/25",
    badge: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
  },
  winning_ads: {
    icon: <Trophy className="w-5 h-5 text-green-500" />,
    bg: "bg-green-50 border-green-100 dark:bg-green-900/10 dark:border-green-900/25",
    badge: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
  },
};

const DEFAULT_CONFIG = {
  icon: <Bookmark className="w-5 h-5 text-primary" />,
  bg: "bg-primary/5 border-primary/10",
  badge: "bg-primary/10 text-primary border-primary/20",
};

export default function Collections() {
  const { data: collections, isLoading } = useGetCollections({
    query: { queryKey: ["getCollections"] as any },
  });

  const createCollection = useCreateCollection();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createCollection.mutateAsync({
      data: { name: name.trim(), type: "inspiration" as any, description: "Custom collection" },
    });
    setIsCreateOpen(false);
    setName("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Collections</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Save and organize ads, strategies, and inspiration for later.
          </p>
        </div>
        <Button size="sm" onClick={() => setIsCreateOpen(true)}>
          <FolderPlus className="w-4 h-4" /> New Collection
        </Button>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : collections && collections.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {collections.map((col) => {
            const cfg = TYPE_CONFIG[col.type] ?? DEFAULT_CONFIG;
            return (
              <Card
                key={col.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] active:shadow-xs ${cfg.bg}`}
              >
                <CardHeader className="pb-2 pt-5 px-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 rounded-lg bg-background shadow-xs border border-border">
                      {cfg.icon}
                    </div>
                    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-4 ${cfg.badge}`}>
                      {col.adCount} items
                    </Badge>
                  </div>
                  <CardTitle className="text-base">{col.name}</CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  <CardDescription className="text-xs line-clamp-2 leading-relaxed">
                    {col.description ?? "Collection of saved items."}
                  </CardDescription>
                  <p className="text-[10px] text-muted-foreground/60 mt-3">
                    Updated {new Date(col.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No collections yet"
          description="Create a collection to start saving ad creatives, strategies, and inspiration."
          actionLabel="Create Collection"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>New Collection</DialogTitle>
            <DialogDescription>Give your collection a name to get started.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label>Collection Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Q4 Campaign Inspiration"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!name.trim() || createCollection.isPending}>
              {createCollection.isPending ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
