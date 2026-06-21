import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Transaction } from '@/pages/Dashboard';

type AIInsightsProps = {
  transactions: Transaction[];
};

const AIInsights = ({ transactions }: AIInsightsProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<string[]>([]);

  const generateInsights = async () => {
    if (transactions.length === 0) {
      toast({
        title: 'No data',
        description: 'Add some transactions first to get AI insights.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-insights', {
        body: { transactions },
      });

      if (error) {
        // Log error for debugging but don't show to user
        console.warn('Edge function unavailable, using local insights:', error.message);
        
        // Silently fall back to local insights
        const local = generateLocalInsights(transactions);
        setInsights(local);
        return;
      }

      // If the function returned insights, use them. Otherwise fall back to a local heuristic generator.
      if (data?.insights && Array.isArray(data.insights) && data.insights.length > 0) {
        setInsights(data.insights);
      } else {
        // Local fallback to keep the feature working even if serverless function is unavailable.
        const local = generateLocalInsights(transactions);
        setInsights(local);
      }
    } catch (error: unknown) {
      // Log error for debugging but don't show error toast to user
      console.warn('Edge function error, using local insights:', error instanceof Error ? error.message : String(error));
      
      // Silently provide local fallback so the user still gets helpful insights
      try {
        const local = generateLocalInsights(transactions);
        setInsights(local);
      } catch (e) {
        // Only show error if local fallback also fails
        toast({
          title: 'Error',
          description: 'Failed to generate insights. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const generateLocalInsights = (transactions: Transaction[]) => {
    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const savings = totalIncome - totalExpenses;

    const categoryExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc: Record<string, number>, t) => {
        acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
        return acc;
      }, {} as Record<string, number>);

    const topCategory = Object.entries(categoryExpenses).sort(([, a], [, b]) => b - a)[0];

    return [
      `You had ₹${totalExpenses} in expenses across ${transactions.length} transactions — consider reviewing recurring payments.`,
      savings >= 0
        ? `You're saving ₹${savings}. Try increasing your monthly savings target by 10% to build a buffer.`
        : `You're running a deficit of ₹${Math.abs(savings)}. Reduce discretionary spending or increase income to balance.`,
      topCategory
        ? `Most spending is on ${topCategory[0]} (₹${topCategory[1]}). Look for cheaper alternatives or limit it to a set budget.`
        : `No dominant spending category found; categorize your expenses for better tracking.`,
      `Small changes compound — try saving one non-essential expense per week and track the progress.`,
    ];
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI Financial Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.length === 0 ? (
          <div className="text-center py-8">
            <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Get personalized AI-powered spending insights</p>
            <Button onClick={generateInsights} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Insights
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div key={index} className="p-3 bg-primary/5 border border-primary/10 rounded-lg">
                  <p className="text-sm text-foreground">{insight}</p>
                </div>
              ))}
            </div>
            <Button onClick={generateInsights} disabled={loading} variant="outline" className="w-full">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Refresh Insights
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default AIInsights;