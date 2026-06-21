import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

type StatsCardsProps = {
  totalIncome: number;
  totalExpenses: number;
  savings: number;
};

const StatsCards = ({ totalIncome, totalExpenses, savings }: StatsCardsProps) => {
  const savingsColor = savings >= 0 ? 'text-income' : 'text-expense';
  const savingsBg = savings >= 0 ? 'bg-income/10' : 'bg-expense/10';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="border-income/20 shadow-lg hover:shadow-xl transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Income</p>
              <p className="text-3xl font-bold text-income">₹{totalIncome.toLocaleString()}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-income/10 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-income" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-expense/20 shadow-lg hover:shadow-xl transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
              <p className="text-3xl font-bold text-expense">₹{totalExpenses.toLocaleString()}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-expense/10 flex items-center justify-center">
              <TrendingDown className="h-6 w-6 text-expense" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className={`border-2 shadow-lg hover:shadow-xl transition-shadow ${savings >= 0 ? 'border-income/30' : 'border-expense/30'}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Current Savings</p>
              <p className={`text-3xl font-bold ${savingsColor}`}>₹{Math.abs(savings).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {savings >= 0 ? 'Great job!' : 'Overspending'}
              </p>
            </div>
            <div className={`h-12 w-12 rounded-full ${savingsBg} flex items-center justify-center`}>
              <Wallet className={`h-6 w-6 ${savingsColor}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsCards;