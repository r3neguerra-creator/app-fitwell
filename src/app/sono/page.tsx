'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Moon, Check } from 'lucide-react';
import { toast } from 'sonner';
import { addSleepLog } from '@/lib/dashboard-actions';

export default function SonoPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    hours: '',
    quality: 'Boa'
  });

  const qualityOptions = ['Excelente', 'Boa', 'Regular', 'Má'];

  useEffect(() => {
    const loadUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth');
        return;
      }
      setUserId(session.user.id);
    };
    loadUser();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.hours) {
      toast.error('Preencha as horas de sono');
      return;
    }

    const hours = parseFloat(formData.hours);
    if (hours < 0 || hours > 24) {
      toast.error('Horas de sono inválidas');
      return;
    }

    setLoading(true);

    try {
      await addSleepLog(userId, hours, formData.quality);

      toast.success('Sono registado com sucesso!');
      router.push('/dashboard');
    } catch (error) {
      console.error('Erro ao registar sono:', error);
      toast.error('Erro ao registar sono');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => router.push('/dashboard')}
              className="text-gray-600"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2.5 rounded-2xl shadow-lg">
                <Moon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Registar Sono
                </h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Como dormiste ontem?</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="hours">Horas de Sono</Label>
                <Input
                  id="hours"
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  placeholder="7.5"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  className="h-12 text-lg"
                />
                <p className="text-sm text-gray-500">
                  Quantas horas dormiste na última noite?
                </p>
              </div>

              <div className="space-y-3">
                <Label>Qualidade do Sono</Label>
                <div className="grid grid-cols-2 gap-3">
                  {qualityOptions.map((quality) => (
                    <button
                      key={quality}
                      type="button"
                      onClick={() => setFormData({ ...formData, quality })}
                      className={`h-14 rounded-xl border-2 font-medium transition-all ${
                        formData.quality === quality
                          ? 'bg-indigo-500 text-white border-indigo-500 shadow-lg'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-2">
                        {formData.quality === quality && <Check className="w-5 h-5" />}
                        {quality}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold text-lg rounded-xl"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Moon className="w-5 h-5 mr-2" />
                    Registar Sono
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Dicas de Sono */}
        <Card className="border-0 shadow-lg mt-6 bg-gradient-to-br from-indigo-50 to-purple-50">
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-3 text-indigo-900">💤 Dicas para Melhor Sono</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">•</span>
                <span>Dormir 7-9 horas por noite é ideal para recuperação muscular</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">•</span>
                <span>Evita ecrãs 1 hora antes de dormir</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">•</span>
                <span>Mantém o quarto fresco e escuro</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">•</span>
                <span>Estabelece uma rotina de sono consistente</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
