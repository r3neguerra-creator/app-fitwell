'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AuthPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          router.replace('/dashboard');
        }
      } catch (error) {
        console.error('Erro ao verificar sessão:', error);
      } finally {
        setCheckingAuth(false);
      }
    };
    checkUser();
  }, [router]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session) {
        const { data: goalData } = await supabase
          .from('user_goals')
          .select('*')
          .eq('user_id', data.user.id)
          .single();

        if (goalData) {
          router.replace('/dashboard');
        } else {
          router.replace('/quiz');
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login com Google');
    }
  };

  const handleFacebookSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login com Facebook');
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="max-w-md mx-auto py-12 px-4">
        <h1 className="text-2xl font-bold text-center mb-8">Login de usuário</h1>

        <form onSubmit={handleSignIn} className="space-y-6">
          <div>
            <Label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Endereço de e-mail
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Endereço de e-mail"
              required
              className="w-full"
            />
          </div>

          <div>
            <Label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Senha
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              required
              className="w-full"
            />
          </div>

          <div className="text-right">
            <a href="/auth/forgot-password" className="text-blue-600 hover:text-blue-800 text-sm">
              Esqueceu-se da senha?
            </a>
          </div>

          {/* Placeholder for captcha */}
          <div className="border border-gray-300 rounded p-4 text-center text-sm text-gray-600">
            Checking your Browser…
            <br />
            Verify you are human
            <br />
            Verifying...
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Entrar
          </Button>
        </form>

        <div className="mt-6 text-center">
          <span className="text-gray-600">ou</span>
        </div>

        <div className="mt-6 space-y-3">
          <Button
            onClick={handleGoogleSignIn}
            variant="outline"
            className="w-full py-2 px-4 border border-gray-300 rounded"
          >
            Continuar com o Google
          </Button>
          <Button
            onClick={handleFacebookSignIn}
            variant="outline"
            className="w-full py-2 px-4 border border-gray-300 rounded"
          >
            Continuar com o Facebook
          </Button>
        </div>

        <div className="mt-6 text-center">
          <span className="text-gray-600">Ainda não é membro? </span>
          <a href="/auth/signup" className="text-blue-600 hover:text-blue-800">
            Registre-se agora!
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}