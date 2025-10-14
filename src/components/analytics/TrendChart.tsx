import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface TrendData {
  month: string;
  papers: number;
  withDatasets: number;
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
        .select('publication_date, has_dataset')
        .not('publication_date', 'is', null)
        .order('publication_date', { ascending: true });

      if (error) throw error;

      const monthlyData = new Map<string, { total: number; withDatasets: number }>();
      
      papers?.forEach(paper => {
        if (paper.publication_date) {
          const date = new Date(paper.publication_date);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          
          const current = monthlyData.get(monthKey) || { total: 0, withDatasets: 0 };
          current.total++;
          if (paper.has_dataset) current.withDatasets++;
          monthlyData.set(monthKey, current);
        }
      });

      const chartData: TrendData[] = Array.from(monthlyData.entries())
        .map(([month, stats]) => ({
          month: month,
          papers: stats.total,
          withDatasets: stats.withDatasets,
        }))
        .slice(-12);

      setData(chartData);
    } catch (error) {
      console.error('Error fetching trend data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 shadow-card">
      <h3 className="text-xl font-semibold mb-4">Publication Trends</h3>
      {loading ? (
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          Loading trend data...
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          No trend data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="month" 
              className="text-xs"
              tickFormatter={(value) => {
                const [year, month] = value.split('-');
                return `${month}/${year.slice(2)}`;
              }}
            />
            <YAxis className="text-xs" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="papers" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name="Total Papers"
            />
            <Line 
              type="monotone" 
              dataKey="withDatasets" 
              stroke="hsl(var(--chart-2))" 
              strokeWidth={2}
              name="With Datasets"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
};
