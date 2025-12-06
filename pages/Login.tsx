import React, { useState } from 'react';
import { Button, Card, Input, Loader } from '../components/UI';
import { MockBackend } from '../services/mockBackend';
import { User } from '../types';
import { Lock, Mail } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
  onSwitchToSignup?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onSwitchToSignup }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleDemoLogin = async (userId: string) => {
    setLoading(true);
    try {
      // In a real app, we'd auth with creds. Here we fetch by ID for demo.
      const user = await MockBackend.getUserProfile(userId);
      if (user) onLogin(user);
    } catch (error) {
      console.error("Login failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStandardLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simulates the default login flow (usually returns Sarah)
      const user = await MockBackend.login(); 
      if (user) onLogin(user);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-md mx-auto space-y-8 py-12">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Welcome Back</h2>
        <p className="text-slate-600">Sign in to CoAT Lab</p>
      </div>

      <Card className="space-y-6">
        <form onSubmit={handleStandardLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Mail size={16} /> Email Address
            </label>
            <Input 
              type="email" 
              placeholder="you@example.com" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Lock size={16} /> Password
            </label>
            <Input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Sign In
          </Button>
        </form>

        {onSwitchToSignup && (
          <div className="text-center pt-2">
            <p className="text-sm text-slate-600">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToSignup}
                className="text-blue-600 hover:text-blue-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
              >
                Sign up
              </button>
            </p>
          </div>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-slate-500">or try demo accounts</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <Button variant="outline" onClick={() => handleDemoLogin('u1')} className="text-sm">
            Login as Sarah (User)
          </Button>
          <Button variant="outline" onClick={() => handleDemoLogin('u2')} className="text-sm">
            Login as Ahmed (Maker)
          </Button>
          <Button variant="outline" onClick={() => handleDemoLogin('u4')} className="text-sm">
            Login as Maria (Organizer)
          </Button>
        </div>
      </Card>
    </div>
  );
};