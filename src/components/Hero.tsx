import { Search, Database, Globe, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Hero = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-hero">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(217_91%_60%/0.1),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,hsl(262_83%_58%/0.08),transparent_50%)]" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
            <span className="text-sm font-medium text-primary">Quantum Research Intelligence Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            Accelerate Global
            <span className="block mt-2 bg-gradient-quantum bg-clip-text text-transparent">
              Atom Interferometry Research
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Automated discovery, multilingual translation, and intelligent analysis of research papers across 7 languages.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" className="text-lg shadow-quantum">
              <Search className="mr-2 h-5 w-5" />
              Start Discovering
            </Button>
            <Button size="lg" variant="outline" className="text-lg">
              <Database className="mr-2 h-5 w-5" />
              View Dashboard
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 max-w-3xl mx-auto">
            <StatCard icon={Globe} value="7" label="Languages" />
            <StatCard icon={Database} value="99%" label="Coverage" />
            <StatCard icon={TrendingUp} value="90%" label="Time Saved" />
            <StatCard icon={Search} value="<2s" label="Query Speed" />
          </div>
        </div>
      </div>
    </section>
  );
};

const StatCard = ({ icon: Icon, value, label }: { icon: any; value: string; label: string }) => (
  <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 shadow-card">
    <Icon className="h-6 w-6 text-primary" />
    <div className="text-2xl font-bold text-foreground">{value}</div>
    <div className="text-sm text-muted-foreground">{label}</div>
  </div>
);
