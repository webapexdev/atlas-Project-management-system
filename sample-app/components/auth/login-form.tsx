'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { login } from '@/app/services/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { refetch } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      await refetch();
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const testAccounts = [
    { email: 'admin@company.com', role: 'Admin', name: 'Sarah Chen' },
    { email: 'manager1@company.com', role: 'Manager', name: 'Michael Rodriguez' },
    { email: 'user@company.com', role: 'User', name: 'Robert Johnson' },
  ];

  const quickLogin = (testEmail: string) => {
    setEmail(testEmail);
    setPassword('password123');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div className="space-y-3">
        <div className="text-sm text-muted-foreground text-center">
          Demo Accounts (password: password123)
        </div>
        <div className="space-y-2">
          {testAccounts.map((account) => (
            <button
              key={account.email}
              onClick={() => quickLogin(account.email)}
              className="w-full flex items-center justify-between rounded-lg border p-3 text-sm hover:bg-muted/50 transition-colors"
              type="button"
            >
              <div className="flex flex-col items-start">
                <span className="font-medium">{account.name}</span>
                <span className="text-xs text-muted-foreground">{account.email}</span>
              </div>
              <Badge variant="outline">{account.role}</Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
