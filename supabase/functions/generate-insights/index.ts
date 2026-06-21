import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface Transaction {
  type: 'income' | 'expense';
  amount: number | string;
  category: string;
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { 
      status: 200,
      headers: corsHeaders 
    });
  }

  try {
    const { transactions } = await req.json();

    if (!transactions || transactions.length === 0) {
      return new Response(
        JSON.stringify({ insights: ['Add some transactions to get personalized insights!'] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const totalIncome = transactions
      .filter((t: Transaction) => t.type === 'income')
      .reduce((sum: number, t: Transaction) => sum + Number(t.amount), 0);

    const totalExpenses = transactions
      .filter((t: Transaction) => t.type === 'expense')
      .reduce((sum: number, t: Transaction) => sum + Number(t.amount), 0);

    const savings = totalIncome - totalExpenses;

    const categoryExpenses = transactions
      .filter((t: Transaction) => t.type === 'expense')
      .reduce((acc: Record<string, number>, t: Transaction) => {
        acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
        return acc;
      }, {} as Record<string, number>);

    const topCategory = Object.entries(categoryExpenses)
      .sort(([, a], [, b]) => (b as number) - (a as number))[0];

    const prompt = `Analyze this financial data and provide 3-4 actionable insights:
    
Total Income: ₹${totalIncome}
Total Expenses: ₹${totalExpenses}
Savings: ₹${savings}
Top Spending Category: ${topCategory ? `${topCategory[0]} (₹${topCategory[1]})` : 'N/A'}
Number of Transactions: ${transactions.length}

Provide insights in the following format (return ONLY the insights, no labels):
- One insight about spending patterns
- One insight about savings potential
- One actionable recommendation
- One motivational comment

Keep each insight concise (1-2 sentences) and specific to the data.`;

    // If no API key is configured, or if the external AI call is unavailable,
    // fall back to a simple rule-based insights generator so the feature still works locally.
    let insights: string[] = [];

    // Priority: OpenAI (if configured) -> Lovable gateway -> local heuristic fallback
    if (OPENAI_API_KEY) {
      // Call OpenAI Chat Completions API (gpt-3.5-turbo as a safe default)
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a helpful financial advisor providing clear, actionable insights.' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 400,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(
            JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
            { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        if (response.status === 401) {
          return new Response(
            JSON.stringify({ error: 'OpenAI API key invalid or unauthorized.' }),
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        const errorText = await response.text();
        console.error('OpenAI error:', response.status, errorText);
        throw new Error('Failed to generate insights from OpenAI');
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content || 'Unable to generate insights';

      insights = aiResponse
        .split('\n')
        .filter((line: string) => line.trim().startsWith('-'))
        .map((line: string) => line.trim().substring(1).trim())
        .filter((line: string) => line.length > 0);
    } else if (LOVABLE_API_KEY) {
      const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LOVABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: 'You are a helpful financial advisor providing clear, actionable insights.' },
            { role: 'user', content: prompt }
          ],
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(
            JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
            { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        if (response.status === 402) {
          return new Response(
            JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }),
            { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        const errorText = await response.text();
        console.error('AI Gateway error:', response.status, errorText);
        throw new Error('Failed to generate insights');
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content || 'Unable to generate insights';
      
      insights = aiResponse
        .split('\n')
        .filter((line: string) => line.trim().startsWith('-'))
        .map((line: string) => line.trim().substring(1).trim())
        .filter((line: string) => line.length > 0);
    } else {
      // Local heuristic insights
      insights = [
        `You had ₹${totalExpenses} in expenses across ${transactions.length} transactions — consider reviewing recurring payments.`,
        savings >= 0
          ? `You're saving ₹${savings}. Try increasing your monthly savings target by 10% to build a buffer.`
          : `You're running a deficit of ₹${Math.abs(savings)}. Reduce discretionary spending or increase income to balance.`,
        topCategory
          ? `Most spending is on ${topCategory[0]} (₹${topCategory[1]}). Look for cheaper alternatives or limit it to a set budget.`
          : `No dominant spending category found; categorize your expenses for better tracking.`,
        `Small changes compound — try saving one non-essential expense per week and track the progress.`,
      ];
    }

    return new Response(
      JSON.stringify({ insights }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-insights function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});