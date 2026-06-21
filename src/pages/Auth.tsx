import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import { Wallet, Loader2 } from 'lucide-react';

interface AuthError extends Error {
  message: string;
  status?: number;
}

const emailSchema = z.string().email('Invalid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({ email: '', password: '', confirmPassword: '' });

  // Check if already logged in
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Session check error:', error);
          return;
        }

        if (session?.user) {
          console.log('User already logged in, redirecting to dashboard');
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Error checking session:', error);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
      if (session?.user) {
        navigate('/dashboard');
      }
    });

    return () => subscription?.unsubscribe();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Basic validation
      if (!loginData.email || !loginData.password) {
        throw new Error('Please enter both email and password');
      }

      // Simple email format check
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(loginData.email)) {
        throw new Error('Please enter a valid email address');
      }

      if (loginData.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      // Check internet connectivity first
      if (!navigator.onLine) {
        throw new Error('No internet connection. Please check your network and try again.');
      }

      console.log('Attempting login with:', loginData.email);
      console.log('Supabase instance:', supabase);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginData.email.trim(),
        password: loginData.password,
      });

      console.log('Login response:', { data, error });

      if (error) {
        console.error('Supabase auth error:', error);
        throw new Error(error.message || error.toString());
      }

      if (data?.session) {
        console.log('Login successful, session established');
        toast({
          title: 'Welcome back!',
          description: 'Successfully logged in.',
        });
        // Navigation will be handled by the onAuthStateChange listener
      } else {
        throw new Error('No session returned after login');
      }
    } catch (error) {
      console.error('Login error details:', error);
      const errorObj = error as AuthError;
      let errorMessage = 'Failed to login - Please try again';
      
      if (errorObj?.message?.includes('Invalid login credentials')) {
        errorMessage = 'Invalid email or password';
      } else if (errorObj?.message?.includes('Email not confirmed')) {
        errorMessage = 'Please confirm your email first';
      } else if (errorObj?.message?.includes('User not found')) {
        errorMessage = 'User account not found. Please sign up first.';
      } else if (errorObj?.message?.includes('No internet')) {
        errorMessage = 'No internet connection. Check your network.';
      } else if (errorObj?.message?.includes('Failed to fetch') || errorObj?.message?.includes('ERR_NAME_NOT_RESOLVED')) {
        errorMessage = 'Network error - Cannot reach server. Check your internet connection.';
      } else if (errorObj?.message) {
        errorMessage = errorObj.message;
      }
      
      toast({
        title: 'Login failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Basic validation
      if (!signupData.email || !signupData.password || !signupData.confirmPassword) {
        throw new Error('Please fill in all fields');
      }

      // Simple email format check
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(signupData.email)) {
        throw new Error('Please enter a valid email address');
      }

      if (signupData.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      if (signupData.password !== signupData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      // Check internet connectivity first
      if (!navigator.onLine) {
        throw new Error('No internet connection. Please check your network and try again.');
      }

      console.log('Attempting signup with:', signupData.email);
      console.log('Supabase instance:', supabase);

      const { data, error } = await supabase.auth.signUp({
        email: signupData.email.trim(),
        password: signupData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      console.log('Signup response:', { data, error });

      if (error) {
        console.error('Supabase signup error:', error);
        throw new Error(error.message || error.toString());
      }

      // Signup successful
      console.log('Signup successful:', data);
      
      toast({
        title: 'Account created!',
        description: data?.user?.identities?.length === 0 
          ? 'Email already exists. Please log in.'
          : 'Check your email to verify your account. You can then log in.',
      });
      
      setSignupData({ email: '', password: '', confirmPassword: '' });
      
      // Optionally auto-login if email confirmation is not required
      if (data?.session) {
        console.log('Auto-logging in after signup');
        // Navigation will be handled by the onAuthStateChange listener
      }
    } catch (error) {
      console.error('Signup error details:', error);
      const errorObj = error as AuthError;
      let errorMessage = 'Failed to create account - Please try again';
      
      if (errorObj?.message?.includes('already registered')) {
        errorMessage = 'This email is already registered. Please log in instead.';
      } else if (errorObj?.message?.includes('Password')) {
        errorMessage = errorObj.message;
      } else if (errorObj?.message?.includes('No internet')) {
        errorMessage = 'No internet connection. Check your network.';
      } else if (errorObj?.message?.includes('Failed to fetch') || errorObj?.message?.includes('ERR_NAME_NOT_RESOLVED')) {
        errorMessage = 'Network error - Cannot reach server. Check your internet connection.';
      } else if (errorObj?.message) {
        errorMessage = errorObj.message;
      }
      
      toast({
        title: 'Signup failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center">
              <Wallet className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Cashflow</CardTitle>
          <CardDescription>Manage your finances with AI-powered insights</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="your@email.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Log In
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="your@email.com"
                    value={signupData.email}
                    onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={signupData.password}
                    onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-confirm">Confirm Password</Label>
                  <Input
                    id="signup-confirm"
                    type="password"
                    placeholder="••••••••"
                    value={signupData.confirmPassword}
                    onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;