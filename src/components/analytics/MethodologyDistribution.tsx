import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface MethodologyData {
  type: string;
  count: number;
}

export const MethodologyDistribution = () => {
  const [data, setData] = useState<MethodologyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMethodologyData();
  }, []);

  const fetchMethodologyData = async () => {
    try {
      const { data: methodologies, error } = await supabase
        .from('methodologies')
        .select('interferometer_type, atomic_species');

      if (error) throw error;

      const typeCounts = new Map<string, number>();
      methodologies?.forEach(method => {
        if (method.interferometer_type) {
          const count = typeCounts.get(method.interferometer_type) || 0;
          typeCounts.set(method.interferometer_type, count + 1);
        }
      });

      const chartData: MethodologyData[] = Array.from(typeCounts.entries())
        .map(([type, count]) => ({
          type: type.replace('_', ' ').toUpperCase(),
          count,
        }))
        .sort((a, b) => b.count - a.count);

      setData(chartData);
    } catch (error) {
      console.error('Error fetching methodology data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 shadow-card">
      <h3 className="text-xl font-semibold mb-4">Interferometer Types</h3>
      {loading ? (
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          Loading methodology data...
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          No methodology data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="type" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Bar dataKey="count" fill="hsl(var(--primary))" name="Papers" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
};
