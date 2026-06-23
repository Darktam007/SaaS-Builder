import React, { useState } from "react";
import { useGetCollections, useCreateCollection } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Bookmark, FolderPlus, Lightbulb, Target, Clock, Trophy } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function Collections() {
  const { data: collections, isLoading } = useGetCollections({
    query: {
      queryKey: ['getCollections'] as any
    }
  });

  const createCollection = useCreateCollection();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");

  const handleCreate = async () => {
    if (!newCollectionName) return;
    await createCollection.mutateAsync({
      data: {
        name: newCollectionName,
        type: 'inspiration' as any,
        description: 'Custom collection'
      }
    });
    setIsCreateOpen(false);
    setNewCollectionName("");
  };

  const getCollectionIcon = (type: string) => {
    switch(type) {
      case 'inspiration': return <Lightbulb className="w-6 h-6 text-blue-500" />;
      case 'competitor_analysis': return <Target className="w-6 h-6 text-red-500" />;
      case 'test_later': return <Clock className="w-6 h-6 text-amber-500" />;
      case 'winning_ads': return <Trophy className="w-6 h-6 text-green-500" />;
      default: return <Bookmark className="w-6 h-6 text-primary" />;
    }
  };

  const getCollectionColor = (type: string) => {
    switch(type) {
      case 'inspiration': return 'bg-blue-50 border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/20';
      case 'competitor_analysis': return 'bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/20';
      case 'test_later': return 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-900/20';
      case 'winning_ads': return 'bg-green-50 border-green-100 dark:bg-green-900/10 dark:border-green-900/20';
      default: return 'bg-primary/5 border-primary/10';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Collections</h2>
          <p className="text-muted-foreground">Save and organize ads, strategies, and inspiration.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <FolderPlus className="w-4 h-4 mr-2" /> New Collection
        </Button>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : collections && collections.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {collections.map((col) => (
            <Card key={col.id} className={`cursor-pointer transition-all hover:shadow-md ${getCollectionColor(col.type)}`}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 rounded-lg bg-background shadow-sm border border-border">
                    {getCollectionIcon(col.type)}
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 rounded-full bg-background border border-border">
                    {col.adCount} items
                  </span>
                </div>
                <CardTitle className="text-lg">{col.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="line-clamp-2">
                  {col.description || 'Collection of saved items.'}
                </CardDescription>
                <div className="text-xs text-muted-foreground mt-4">
                  Updated {new Date(col.updatedAt).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No collections yet"
          description="Create a collection to start saving ad creatives and strategies."
          actionLabel="Create Collection"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Collection</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Collection Name</Label>
              <Input 
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="e.g. Q4 Campaign Inspiration"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newCollectionName || createCollection.isPending}>
              {createCollection.isPending ? "Creating..." : "Create Collection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}