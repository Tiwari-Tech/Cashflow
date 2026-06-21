import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Session } from '@supabase/supabase-js';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import StatsCards from '@/components/dashboard/StatsCards';
import TransactionList from '@/components/dashboard/TransactionList';
import AddTransactionDialog from '@/components/dashboard/AddTransactionDialog';
import AIInsights from '@/components/dashboard/AIInsights';
import FinancialCharts from '@/components/dashboard/FinancialCharts';
import { Loader2 } from 'lucide-react';

export type Transaction = {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  notes: string | null;
  type: 'income' | 'expense';
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate('/auth');
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (!session) {
        navigate('/auth');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (session?.user) {
      fetchTransactions();
    }
  }, [session, refreshKey]);

  const fetchTransactions = async () => {
    if (!session?.user) return;

    try {
      const [incomeResult, expenseResult] = await Promise.all([
        supabase.from('income').select('*').eq('user_id', session.user.id).order('date', { ascending: false }),
        supabase.from('expenses').select('*').eq('user_id', session.user.id).order('date', { ascending: false }),
      ]);

      const incomeData = (incomeResult.data || []).map(item => ({ ...item, type: 'income' as const }));
      const expenseData = (expenseResult.data || []).map(item => ({ ...item, type: 'expense' as const }));

      const allTransactions = [...incomeData, ...expenseData].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setTransactions(allTransactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const handleTransactionAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleTransactionDeleted = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const savings = totalIncome - totalExpenses;

  return (
    <DashboardLayout>
      <div className="space-y-3">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-xs text-muted-foreground">Track your finances and get AI insights</p>
          </div>
          <AddTransactionDialog onTransactionAdded={handleTransactionAdded} />
        </div>

        <StatsCards totalIncome={totalIncome} totalExpenses={totalExpenses} savings={savings} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <FinancialCharts transactions={transactions} />
          </div>
          <div>
            <AIInsights transactions={transactions} />
          </div>
        </div>

        <TransactionList transactions={transactions} onTransactionDeleted={handleTransactionDeleted} />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;