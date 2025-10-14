import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface LanguageData {
  name: string;
  value: number;
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

const languageMap: Record<string, string> = {
  'en': 'English',
  'cn': 'Chinese',
  'jp': 'Japanese',
  'ru': 'Russian',
  'fr': 'French',
  'de': 'German',
  'sp': 'Spanish',
  'kr': 'Korean',
};

export const LanguageDistribution = () => {
  const [data, setData] = useState<LanguageData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLanguageData();
  }, []);

  const fetchLanguageData = async () => {
    try {
      const { data: papers, error } = await supabase
        .from('papers')
        .select('language');

      if (error) throw error;

      const languageCounts = new Map<string, number>();
      papers?.forEach(paper => {
        const count = languageCounts.get(paper.language) || 0;
        languageCounts.set(paper.language, count + 1);
      });

      const chartData: LanguageData[] = Array.from(languageCounts.entries())
        .map(([lang, count]) => ({
          name: languageMap[lang] || lang.toUpperCase(),
          value: count,
        }))
        .sort((a, b) => b.value - a.value);

      setData(chartData);
    } catch (error) {
      console.error('Error fetching language data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 shadow-card">
      <h3 className="text-xl font-semibold mb-4">Language Distribution</h3>
      {loading ? (
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          Loading language data...
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          No language data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
};
