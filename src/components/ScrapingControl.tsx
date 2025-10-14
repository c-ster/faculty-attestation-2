import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Search, CheckCircle, XCircle } from "lucide-react";

export const ScrapingControl = () => {
  const [sourceUrl, setSourceUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleStartScraping = async () => {
    if (!sourceUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter a source URL",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('scrape-papers', {
        body: { source: sourceUrl }
      });

      if (error) throw error;

      toast({
        title: "Scraping Complete",
        description: `Successfully scraped ${data.papersFound} papers from ${sourceUrl}`,
      });

      setSourceUrl("");
    } catch (error: any) {
      console.error('Scraping error:', error);
      toast({
        title: "Scraping Failed",
        description: error.message || "Failed to scrape papers",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6 backdrop-blur-sm bg-background/95 border-border/50">
      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Search className="w-5 h-5" />
        Scrape Research Papers
      </h3>
      
      <div className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Enter source URL (e.g., arXiv, journal website)"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleStartScraping()}
            className="flex-1"
          />
          <Button 
            onClick={handleStartScraping}
            disabled={isLoading || !sourceUrl.trim()}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Scraping...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Start Scrape
              </>
            )}
          </Button>
        </div>

        <div className="text-sm text-muted-foreground space-y-2">
          <p className="font-medium">Suggested sources:</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>arXiv: https://arxiv.org/list/physics.atom-ph/recent</li>
            <li>Journal websites with atom interferometry research</li>
            <li>University research group pages</li>
          </ul>
        </div>
      </div>
    </Card>
  );
};
