import { useState } from "react";
import { Search, SlidersHorizontal, Download, Languages } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const mockPapers = [
  {
    id: 1,
    title: "High-Precision Atom Interferometry with Strontium",
    titleTranslated: "用锶实现高精度原子干涉仪",
    authors: ["Zhang Wei", "Liu Chen", "Wang Ming"],
    journal: "Nature Physics",
    date: "2025-09-15",
    language: "CN",
    doi: "10.1038/s41567-025-01234-5",
    tags: ["Strontium", "Precision Measurement", "Interferometry"],
    sensitivity: "1.2 × 10⁻¹¹ rad/s",
    hasDataset: true,
  },
  {
    id: 2,
    title: "Quantum Sensing Applications in Gravitational Wave Detection",
    titleTranslated: "重力波検出における量子センシング応用",
    authors: ["Tanaka Hiroshi", "Yamamoto Kenji"],
    journal: "Physical Review Letters",
    date: "2025-08-22",
    language: "JP",
    doi: "10.1103/PhysRevLett.135.123456",
    tags: ["Gravitational Waves", "Quantum Sensing", "Cold Atoms"],
    sensitivity: "8.5 × 10⁻¹² rad/s",
    hasDataset: false,
  },
  {
    id: 3,
    title: "Compact Rubidium Interferometer for Navigation Systems",
    titleTranslated: "Компактный рубидиевый интерферометр для навигационных систем",
    authors: ["Petrov Alexei", "Ivanova Svetlana"],
    journal: "Applied Physics B",
    date: "2025-10-05",
    language: "RU",
    doi: "10.1007/s00340-025-7890-1",
    tags: ["Rubidium", "Navigation", "Miniaturization"],
    sensitivity: "3.2 × 10⁻¹⁰ rad/s",
    hasDataset: true,
  },
];

export const SearchInterface = () => {
  const [searchQuery, setSearchQuery] = useState("");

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
                className="pl-10 h-12 text-base"
              />
            </div>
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
          
          <div className="space-y-4">
            {mockPapers.map((paper) => (
              <PaperCard key={paper.id} paper={paper} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const PaperCard = ({ paper }: { paper: typeof mockPapers[0] }) => (
  <Card className="p-6 hover:shadow-quantum transition-all duration-300 border-border/50">
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              <Languages className="h-3 w-3 mr-1" />
              {paper.language}
            </Badge>
            {paper.hasDataset && (
              <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                Dataset Available
              </Badge>
            )}
          </div>
          <h3 className="text-xl font-semibold text-foreground leading-tight">
            {paper.title}
          </h3>
          <p className="text-sm text-muted-foreground italic">
            {paper.titleTranslated}
          </p>
        </div>
        <Button size="sm" variant="ghost">
          <Download className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {paper.tags.map((tag) => (
          <Badge key={tag} variant="outline" className="text-xs">
            {tag}
          </Badge>
        ))}
      </div>
      
      <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
        <div className="space-y-1">
          <p className="font-medium">{paper.authors.join(", ")}</p>
          <p>
            {paper.journal} • {new Date(paper.date).toLocaleDateString()}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-primary">Sensitivity</p>
          <p className="text-sm font-mono">{paper.sensitivity}</p>
        </div>
      </div>
    </div>
  </Card>
);
