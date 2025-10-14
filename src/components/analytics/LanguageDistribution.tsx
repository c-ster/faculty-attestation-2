import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";

interface LanguageData {
  name: string;
  value: number;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--secondary))',
  'hsl(var(--accent))',
  'hsl(var(--muted))',
  '#8884d8',
  '#82ca9d',
  '#ffc658',
  '#ff8042',
];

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

      const languageMap: Record<string, string> = {
        'en': 'English',
        'cn': 'Chinese',
        'jp': 'Japanese',
        'ru': 'Russian',
        'fr': 'French',
        'de': 'German',
        'sp': 'Spanish',
        'kr': 'Korean'
      };

      // Count by language
      const grouped = papers?.reduce((acc: Record<string, number>, paper) => {
        const langName = languageMap[paper.language] || paper.language;
        acc[langName] = (acc[langName] || 0) + 1;
        return acc;
      }, {});

      const chartData = Object.entries(grouped || {})
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

      setData(chartData);
    } catch (error) {
      console.error('Error fetching language data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Card className="p-6"><div className="text-muted-foreground">Loading language data...</div></Card>;
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Language Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px'
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
};
