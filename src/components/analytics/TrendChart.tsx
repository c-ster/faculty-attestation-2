import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";

interface TrendData {
  date: string;
  count: number;
}

export const TrendChart = () => {
  const [data, setData] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrendData();
  }, []);

  const fetchTrendData = async () => {
    try {
      const { data: papers, error } = await supabase
        .from('papers')
        .select('publication_date')
        .order('publication_date', { ascending: true });

      if (error) throw error;

      // Group by month
      const grouped = papers?.reduce((acc: Record<string, number>, paper) => {
        if (paper.publication_date) {
          const month = paper.publication_date.substring(0, 7); // YYYY-MM
          acc[month] = (acc[month] || 0) + 1;
        }
        return acc;
      }, {});

      const chartData = Object.entries(grouped || {})
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-12); // Last 12 months

      setData(chartData);
    } catch (error) {
      console.error('Error fetching trend data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Card className="p-6"><div className="text-muted-foreground">Loading trend data...</div></Card>;
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Publication Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis 
            dataKey="date" 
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
          <Line 
            type="monotone" 
            dataKey="count" 
            stroke="hsl(var(--primary))" 
            strokeWidth={2}
            name="Papers Published"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};
