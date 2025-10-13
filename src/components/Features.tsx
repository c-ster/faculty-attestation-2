import { Globe, Database, Zap, Network, Shield, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: Globe,
    title: "Multilingual Discovery",
    description: "Seamlessly search and translate research across Chinese, Japanese, Russian, French, German, Spanish, and Korean publications.",
  },
  {
    icon: Database,
    title: "Intelligent Metadata Extraction",
    description: "AI-powered parsing of experimental parameters, methodologies, and results with 98% accuracy.",
  },
  {
    icon: Zap,
    title: "Real-Time Updates",
    description: "Daily automated scraping of arXiv, PubMed, IEEE Xplore, Nature, Science, and APS journals.",
  },
  {
    icon: Network,
    title: "Citation Networks",
    description: "Visualize research impact through interactive collaboration and influence mapping.",
  },
  {
    icon: Shield,
    title: "Data Reproducibility",
    description: "Prioritize papers with verifiable experimental datasets for evaluation and validation.",
  },
  {
    icon: TrendingUp,
    title: "Trend Analysis",
    description: "Track emerging methodologies, sensitivity improvements, and geographic research patterns.",
  },
];

export const Features = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Platform Capabilities</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Purpose-built tools for accelerating quantum sensing research worldwide
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card 
                key={feature.title}
                className="p-6 space-y-4 shadow-card hover:shadow-quantum transition-all duration-300 border-border/50"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-quantum flex items-center justify-center">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
