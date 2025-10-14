import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface ScrapingSource {
  id: string;
  name: string;
  base_url: string;
  enabled: boolean;
  papers_count: number;
  last_scraped_at: string | null;
}

export const SourceConfiguration = () => {
  const [sources, setSources] = useState<ScrapingSource[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      const { data, error } = await supabase
        .from('scraping_sources')
        .select('*')
        .order('name');

      if (error) throw error;
      setSources(data || []);
    } catch (error) {
      console.error('Error fetching sources:', error);
      toast({
        title: "Error",
        description: "Failed to load scraping sources",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleSource = async (sourceId: string, enabled: boolean) => {
    try {
      const { error } = await supabase
        .from('scraping_sources')
        .update({ enabled })
        .eq('id', sourceId);

      if (error) throw error;

      setSources(sources.map(s => 
        s.id === sourceId ? { ...s, enabled } : s
      ));

      toast({
        title: "Success",
        description: `Source ${enabled ? 'enabled' : 'disabled'}`,
      });
    } catch (error) {
      console.error('Error toggling source:', error);
      toast({
        title: "Error",
        description: "Failed to update source",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <Card className="p-6"><div className="text-muted-foreground">Loading sources...</div></Card>;
  }

  return (
    <Card className="p-6">
      <h3 className="text-xl font-semibold mb-4">Scraping Sources Configuration</h3>
      <div className="space-y-4">
        {sources.map((source) => (
          <div key={source.id} className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium">{source.name}</h4>
                {source.enabled && <Badge variant="secondary">Active</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{source.base_url}</p>
              <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                <span>Papers: {source.papers_count}</span>
                {source.last_scraped_at && (
                  <span>Last scraped: {new Date(source.last_scraped_at).toLocaleDateString()}</span>
                )}
              </div>
            </div>
            <Switch
              checked={source.enabled}
              onCheckedChange={(checked) => toggleSource(source.id, checked)}
            />
          </div>
        ))}
      </div>
    </Card>
  );
};
