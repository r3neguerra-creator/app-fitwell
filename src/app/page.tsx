'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        // Verificar se completou o quiz
        const { data: goalData } = await supabase
          .from('user_goals')
          .select('*')
          .eq('user_id', session.user.id)
          .single();

        if (goalData) {
          router.push('/dashboard');
        } else {
          router.push('/quiz');
        }
      } else {
        router.push('/auth');
      }
    };

    checkAuth();
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      <p className="text-xl text-muted-foreground">Carregando FitWell...</p>
    </div>
  );
}
