import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";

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
        .select('interferometer_type');

      if (error) throw error;

      // Count by interferometer type
      const grouped = methodologies?.reduce((acc: Record<string, number>, method) => {
        if (method.interferometer_type) {
          acc[method.interferometer_type] = (acc[method.interferometer_type] || 0) + 1;
        }
        return acc;
      }, {});

      const chartData = Object.entries(grouped || {})
        .map(([type, count]) => ({ type, count }))
        .sort((a, b) => b.count - a.count);

      setData(chartData);
    } catch (error) {
      console.error('Error fetching methodology data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Card className="p-6"><div className="text-muted-foreground">Loading methodology data...</div></Card>;
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Interferometer Types</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis 
            dataKey="type" 
            className="text-xs"
            tick={{ fill: 'hsl(var(--foreground))' }}
          />
          <YAxis 
            className="text-xs"
            tick={{ fill: 'hsl(var(--foreground))' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px'
            }}
          />
          <Legend />
          <Bar 
            dataKey="count" 
            fill="hsl(var(--primary))" 
            name="Papers"
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};
