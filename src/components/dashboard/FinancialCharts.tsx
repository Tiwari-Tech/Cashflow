import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Transaction } from '@/pages/Dashboard';

type FinancialChartsProps = {
  transactions: Transaction[];
};

const COLORS = {
  income: 'hsl(142 76% 36%)',
  expense: 'hsl(0 84% 60%)',
  categories: ['hsl(231 48% 48%)', 'hsl(142 76% 36%)', 'hsl(0 84% 60%)', 'hsl(38 92% 50%)', 'hsl(220 40% 30%)', 'hsl(280 60% 50%)'],
};

const FinancialCharts = ({ transactions }: FinancialChartsProps) => {
  
  // Monthly comparison data
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(currentYear, currentMonth - i, 1);
    const monthName = date.toLocaleDateString('en', { month: 'short' });
    
    const monthTransactions = transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
    });

    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expense = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return { month: monthName, income, expense };
  }).reverse();

  // Category breakdown for expenses
  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
      return acc;
    }, {} as Record<string, number>);

  const categoryData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Income vs Expenses (Last 6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              {/* use CSS variables where possible so colors adapt to theme */}
              <CartesianGrid stroke={"hsl(var(--border))"} strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fill: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} axisLine={{ stroke: 'hsl(var(--foreground))' }} tickLine={{ stroke: 'hsl(var(--foreground))' }} />
              <YAxis tick={{ fill: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} axisLine={{ stroke: 'hsl(var(--foreground))' }} tickLine={{ stroke: 'hsl(var(--foreground))' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.5rem',
                  color: 'hsl(var(--foreground))',
                  fontFamily: 'var(--font-sans)'
                }}
                itemStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend wrapperStyle={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
              <Bar dataKey="income" fill={COLORS.income} name="Income" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expense" fill={COLORS.expense} name="Expenses" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {categoryData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Expenses by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="40%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  stroke="transparent"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS.categories[index % COLORS.categories.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.5rem',
                    color: 'hsl(var(--foreground))',
                    fontFamily: 'var(--font-sans)'
                  }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FinancialCharts;