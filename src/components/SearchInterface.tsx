import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, Download, Languages, FileText, FileJson, FileCode } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { exportToCSV, exportToBibTeX, exportToJSON } from "@/utils/exportUtils";

interface Paper {
  id: string;
  title: string;
  title_translated: string | null;
  abstract: string | null;
  abstract_translated?: string | null;
  language: string;
  publication_date: string | null;
  journal: string | null;
  doi?: string | null;
  arxiv_id?: string | null;
  source_url?: string | null;
  has_dataset: boolean;
}

export const SearchInterface = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchPapers();
  }, []);

  const fetchPapers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('papers')
        .select('id, title, title_translated, abstract, abstract_translated, language, publication_date, journal, doi, arxiv_id, source_url, has_dataset')
        .order('publication_date', { ascending: false })
        .limit(20);

      if (error) throw error;
      setPapers(data || []);
    } catch (error) {
      console.error('Error fetching papers:', error);
      toast({
        title: "Error",
        description: "Failed to load research papers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format: 'csv' | 'bibtex' | 'json') => {
    if (papers.length === 0) {
      toast({
        title: "No data to export",
        description: "Please search for papers first",
        variant: "destructive",
      });
      return;
    }

    try {
      switch (format) {
        case 'csv':
          exportToCSV(papers);
          break;
        case 'bibtex':
          exportToBibTeX(papers);
          break;
        case 'json':
          exportToJSON(papers);
          break;
      }
      
      toast({
        title: "Export successful",
        description: `Exported ${papers.length} papers as ${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "An error occurred while exporting",
        variant: "destructive",
      });
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchPapers();
      return;
    }

    try {
      setLoading(true);
      
      // Generate embedding for search query
      const { data: embeddingData, error: embeddingError } = await supabase.functions.invoke(
        'generate-embedding',
        { body: { text: searchQuery } }
      );

      if (embeddingError || !embeddingData?.embedding) {
        console.error('Embedding generation failed, falling back to text search:', embeddingError);
        // Fallback to basic text search
        const { data, error } = await supabase.rpc('search_papers', {
          search_query: searchQuery
        });
        if (error) throw error;
        setPapers(data || []);
        return;
      }

      // Use semantic search with embedding
      const { data, error } = await supabase.rpc('search_papers_semantic', {
        query_embedding: embeddingData.embedding,
        match_threshold: 0.6,
        match_count: 20
      });

      if (error) throw error;
      setPapers(data || []);
    } catch (error) {
      console.error('Error searching papers:', error);
      toast({
        title: "Error",
        description: "Search failed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Discover Research Papers</h2>
            <p className="text-lg text-muted-foreground">
              Search across multilingual publications with semantic understanding
            </p>
          </div>
          
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by methodology, species, sensitivity, or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10 h-12 text-base"
              />
            </div>
            <Button size="lg" onClick={handleSearch} disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="lg" variant="outline" disabled={papers.length === 0}>
                  <Download className="h-5 w-5 mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => handleExport('csv')}>
                  <FileText className="h-4 w-4 mr-2" />
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('bibtex')}>
                  <FileCode className="h-4 w-4 mr-2" />
                  Export as BibTeX
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('json')}>
                  <FileJson className="h-4 w-4 mr-2" />
                  Export as JSON
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button size="lg" variant="outline">
              <SlidersHorizontal className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">All Languages</Badge>
            <Badge variant="outline">With Datasets</Badge>
            <Badge variant="outline">High Sensitivity</Badge>
            <Badge variant="outline">Recent</Badge>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="text-muted-foreground">Loading research papers...</div>
            </div>
          ) : papers.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">No papers found. Try a different search query.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {papers.map((paper) => (
                <PaperCard key={paper.id} paper={paper} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const PaperCard = ({ paper }: { paper: Paper }) => {
  const languageMap: Record<string, string> = {
    'en': 'EN', 'cn': 'CN', 'jp': 'JP', 'ru': 'RU',
    'fr': 'FR', 'de': 'DE', 'sp': 'SP', 'kr': 'KR'
  };

  return (
    <Card className="p-6 hover:shadow-quantum transition-all duration-300 border-border/50">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                <Languages className="h-3 w-3 mr-1" />
                {languageMap[paper.language] || paper.language.toUpperCase()}
              </Badge>
              {paper.has_dataset && (
                <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                  Dataset Available
                </Badge>
              )}
            </div>
            <h3 className="text-xl font-semibold text-foreground leading-tight">
              {paper.title}
            </h3>
            {paper.title_translated && (
              <p className="text-sm text-muted-foreground italic">
                {paper.title_translated}
              </p>
            )}
          </div>
          <Button size="sm" variant="ghost">
            <Download className="h-4 w-4" />
          </Button>
        </div>
        
        {paper.abstract && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {paper.abstract}
          </p>
        )}
        
        <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
          <div className="space-y-1">
            {paper.journal && <p className="font-medium">{paper.journal}</p>}
            {paper.publication_date && (
              <p>Published: {new Date(paper.publication_date).toLocaleDateString()}</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
