import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingUp, Brain, BarChart3, Shield, Zap } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center shadow-lg">
                <Wallet className="h-10 w-10 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
              Master Your <span className="text-primary">Financial Future</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Track income and expenses, visualize your spending patterns, and get AI-powered insights to make smarter financial decisions.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" onClick={() => navigate('/auth')} className="text-lg px-8">
                Get Started Free
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/auth')} className="text-lg px-8">
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-12">
            Everything You Need to <span className="text-primary">Take Control</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              icon={<TrendingUp className="h-8 w-8 text-income" />}
              title="Income Tracking"
              description="Record all your income sources and watch your earnings grow month over month."
            />
            <FeatureCard
              icon={<BarChart3 className="h-8 w-8 text-primary" />}
              title="Expense Management"
              description="Categorize and track every expense to understand where your money goes."
            />
            <FeatureCard
              icon={<Brain className="h-8 w-8 text-primary" />}
              title="AI Insights"
              description="Get personalized recommendations based on your spending patterns and financial goals."
            />
            <FeatureCard
              icon={<BarChart3 className="h-8 w-8 text-primary" />}
              title="Visual Analytics"
              description="Beautiful charts and graphs that make your financial data easy to understand."
            />
            <FeatureCard
              icon={<Shield className="h-8 w-8 text-success" />}
              title="Secure & Private"
              description="Your financial data is encrypted and protected with enterprise-grade security."
            />
            <FeatureCard
              icon={<Zap className="h-8 w-8 text-warning" />}
              title="Real-time Updates"
              description="See your financial status update instantly as you add new transactions."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center bg-card border border-border rounded-2xl p-12 shadow-lg">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Ready to Transform Your Finances?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of users who have taken control of their financial future. Start tracking today!
            </p>
            <Button size="lg" onClick={() => navigate('/auth')} className="text-lg px-10">
              Start Your Journey
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2024 Cashflow. Built with Lovable Cloud.</p>
        </div>
      </footer>
    </div>
  );
};

type FeatureCardProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => (
  <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-shadow">
    <div className="h-14 w-14 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

export default Index;