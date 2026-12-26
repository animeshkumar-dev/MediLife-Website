import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useApp();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    const res = await requestPasswordReset(email);
    setBusy(false);
    setMessage(res.message);
  };

  return (
    <div className="py-16">
      <div className="container max-w-md">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-[#445B5E] hover:text-[#0E6A79] mb-5">
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>
        <Card>
          <CardContent className="p-6 sm:p-8">
            <h1 className="font-display text-2xl font-bold text-[#122628]">Reset password</h1>
            <p className="mt-1.5 text-sm text-[#597073]">
              Enter your registered email address to receive password reset instructions.
            </p>

            {message ? (
              <div className="mt-5 rounded-lg border border-[#B3D9DF] bg-[#E6F3F5] p-4 text-sm text-[#0B3F2B] flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fp-email">Email Address</Label>
                  <Input
                    id="fp-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? 'Sending…' : 'Send Reset Instructions'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
