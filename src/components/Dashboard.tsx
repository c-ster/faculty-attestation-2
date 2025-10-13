import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Globe, Database, Zap, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const Dashboard = () => {
  const [totalPapers, setTotalPapers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { count } = await supabase
        .from('papers')
        .select('*', { count: 'exact', head: true });
      
      setTotalPapers(count || 0);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const { data, error } = await supabase.functions.invoke('seed-data');
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Seeded ${data.papers?.length || 0} research papers`,
      });
      
      fetchStats();
    } catch (error) {
      console.error('Error seeding data:', error);
      toast({
        title: "Error",
        description: "Failed to seed sample data",
        variant: "destructive",
      });
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Research Intelligence</h2>
            <p className="text-lg text-muted-foreground">
              Real-time analytics across the global atom interferometry landscape
            </p>
            {totalPapers === 0 && !loading && (
              <Button 
                onClick={handleSeedData} 
                disabled={seeding}
                className="shadow-quantum"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${seeding ? 'animate-spin' : ''}`} />
                {seeding ? 'Loading Sample Data...' : 'Load Sample Research Papers'}
              </Button>
            )}
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              icon={Database}
              label="Papers Indexed"
              value={loading ? "..." : totalPapers.toString()}
              trend={totalPapers > 0 ? `${totalPapers} total` : "No data yet"}
              trendUp={totalPapers > 0}
            />
            <MetricCard
              icon={Globe}
              label="Languages"
              value="7"
              trend="CN, JP, RU, FR, DE, SP, KR"
            />
            <MetricCard
              icon={TrendingUp}
              label="Citations Mapped"
              value="45,621"
              trend="+1,203 this week"
              trendUp
            />
            <MetricCard
              icon={Zap}
              label="Avg Query Time"
              value="1.3s"
              trend="98% < 2s target"
            />
          </div>
          
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 space-y-4 shadow-card">
              <h3 className="text-xl font-semibold">Trending Methodologies</h3>
              <div className="space-y-3">
                <TrendBar label="Strontium Interferometry" percentage={85} color="bg-primary" />
                <TrendBar label="Compact Navigation Systems" percentage={68} color="bg-accent" />
                <TrendBar label="Gravitational Wave Detection" percentage={52} color="bg-primary-glow" />
                <TrendBar label="Rubidium Clock Applications" percentage={45} color="bg-muted-foreground" />
              </div>
            </Card>
            
            <Card className="p-6 space-y-4 shadow-card">
              <h3 className="text-xl font-semibold">Geographic Distribution</h3>
              <div className="space-y-3">
                <GeographicBar label="China" count="3,421" percentage={27} />
                <GeographicBar label="United States" count="2,894" percentage={23} />
                <GeographicBar label="Japan" count="2,156" percentage={17} />
                <GeographicBar label="Germany" count="1,823" percentage={14} />
                <GeographicBar label="France" count="1,447" percentage={11} />
              </div>
            </Card>
          </div>
          
          <Card className="p-6 shadow-card">
            <h3 className="text-xl font-semibold mb-4">Recent Discoveries</h3>
            <div className="space-y-3">
              <DiscoveryItem
                title="Breakthrough in Cold Atom Sensitivity"
                institution="Tsinghua University"
                date="2 days ago"
                sensitivity="1.2 × 10⁻¹¹"
              />
              <DiscoveryItem
                title="Miniaturized Interferometer for Space Applications"
                institution="MIT Lincoln Lab"
                date="4 days ago"
                sensitivity="3.5 × 10⁻¹⁰"
              />
              <DiscoveryItem
                title="Multi-species Quantum Sensing Platform"
                institution="Max Planck Institute"
                date="1 week ago"
                sensitivity="8.7 × 10⁻¹²"
              />
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

const MetricCard = ({ icon: Icon, label, value, trend, trendUp }: any) => (
  <Card className="p-6 space-y-3 shadow-card hover:shadow-quantum transition-all duration-300">
    <div className="flex items-center justify-between">
      <Icon className="h-8 w-8 text-primary" />
      {trendUp && <TrendingUp className="h-4 w-4 text-green-500" />}
    </div>
    <div>
      <div className="text-3xl font-bold text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </div>
    <div className="text-xs text-muted-foreground pt-2 border-t">{trend}</div>
  </Card>
);

const TrendBar = ({ label, percentage, color }: any) => (
  <div className="space-y-2">
    <div className="flex justify-between text-sm">
      <span className="text-foreground">{label}</span>
      <span className="text-muted-foreground">{percentage}%</span>
    </div>
    <div className="h-2 bg-muted rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }} />
    </div>
  </div>
);

const GeographicBar = ({ label, count, percentage }: any) => (
  <div className="flex items-center gap-3">
    <div className="w-24 text-sm font-medium text-foreground">{label}</div>
    <div className="flex-1 h-8 bg-muted rounded-lg overflow-hidden relative">
      <div 
        className="h-full bg-gradient-quantum rounded-lg transition-all duration-500" 
        style={{ width: `${percentage}%` }} 
      />
      <div className="absolute inset-0 flex items-center px-3 text-xs font-medium">
        {count} papers
      </div>
    </div>
  </div>
);

const DiscoveryItem = ({ title, institution, date, sensitivity }: any) => (
  <div className="flex items-start justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
    <div className="space-y-1 flex-1">
      <h4 className="font-medium text-foreground">{title}</h4>
      <p className="text-sm text-muted-foreground">{institution} • {date}</p>
    </div>
    <Badge variant="secondary" className="ml-4">
      {sensitivity} rad/s
    </Badge>
  </div>
);
