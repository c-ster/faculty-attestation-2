import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw } from "lucide-react";

interface ScrapingSource {
  id: string;
  name: string;
  base_url: string;
  enabled: boolean;
  last_scraped_at: string | null;
  papers_count: number;
}

export const ScrapingSourceManager = () => {
  const [sources, setSources] = useState<ScrapingSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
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

  const handleGenerateEmbeddings = async () => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-embeddings');
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Generated embeddings for ${data.processed} papers`,
      });
    } catch (error) {
      console.error('Error generating embeddings:', error);
      toast({
        title: "Error",
        description: "Failed to generate embeddings",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">Scraping Sources</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Configure which sources to scrape for research papers
          </p>
        </div>
        <Button 
          onClick={handleGenerateEmbeddings}
          disabled={generating}
          variant="outline"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Generating...' : 'Generate Embeddings'}
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">
          Loading sources...
        </div>
      ) : (
        <div className="space-y-4">
          {sources.map((source) => (
            <div 
              key={source.id}
              className="flex items-center justify-between p-4 rounded-lg border bg-card"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h4 className="font-medium">{source.name}</h4>
                  <Badge variant={source.enabled ? "default" : "secondary"}>
                    {source.enabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {source.base_url}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span>{source.papers_count} papers</span>
                  {source.last_scraped_at && (
                    <span>
                      Last scraped: {new Date(source.last_scraped_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <Switch checked={source.enabled} disabled />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
