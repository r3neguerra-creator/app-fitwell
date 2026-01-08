'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, ArrowLeft, Target, Activity, TrendingUp, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type QuizData = {
  primary_goal: string;
  fitness_level: string;
  workout_frequency: string;
  preferred_activities: string[];
  health_conditions: string[];
};

export default function QuizPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [userId, setUserId] = useState<string | null>(null);
  const totalSteps = 5;

  const [quizData, setQuizData] = useState<QuizData>({
    primary_goal: '',
    fitness_level: '',
    workout_frequency: '',
    preferred_activities: [],
    health_conditions: [],
  });

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth');
      } else {
        setUserId(session.user.id);
        
        // Verificar se já completou o quiz
        const { data: goalData } = await supabase
          .from('user_goals')
          .select('*')
          .eq('user_id', session.user.id)
          .single();

        if (goalData) {
          router.push('/dashboard');
        }
      }
    };
    checkAuth();
  }, [router]);

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleActivity = (activity: string) => {
    setQuizData(prev => ({
      ...prev,
      preferred_activities: prev.preferred_activities.includes(activity)
        ? prev.preferred_activities.filter(a => a !== activity)
        : [...prev.preferred_activities, activity]
    }));
  };

  const toggleHealthCondition = (condition: string) => {
    setQuizData(prev => ({
      ...prev,
      health_conditions: prev.health_conditions.includes(condition)
        ? prev.health_conditions.filter(c => c !== condition)
        : [...prev.health_conditions, condition]
    }));
  };

  const handleSubmit = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('user_goals').insert([
        {
          user_id: userId,
          primary_goal: quizData.primary_goal,
          fitness_level: quizData.fitness_level,
          workout_frequency: quizData.workout_frequency,
          preferred_activities: quizData.preferred_activities,
          health_conditions: quizData.health_conditions,
        },
      ]);

      if (error) throw error;

      toast.success('Perfil configurado com sucesso!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar dados');
    } finally {
      setLoading(false);
    }
  };

  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle className="text-2xl font-bold">Configure seu Perfil</CardTitle>
            <span className="text-sm text-gray-500">
              Passo {currentStep} de {totalSteps}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <CardDescription className="mt-4">
            Vamos personalizar sua experiência no FitWell
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Passo 1: Objetivo Principal */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold">Qual é seu objetivo principal?</h3>
              </div>
              <RadioGroup
                value={quizData.primary_goal}
                onValueChange={(value) => setQuizData({ ...quizData, primary_goal: value })}
              >
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="weight_loss" id="weight_loss" />
                  <Label htmlFor="weight_loss" className="cursor-pointer flex-1">
                    <div className="font-medium">Perda de Peso</div>
                    <div className="text-sm text-gray-500">Reduzir gordura corporal</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="muscle_gain" id="muscle_gain" />
                  <Label htmlFor="muscle_gain" className="cursor-pointer flex-1">
                    <div className="font-medium">Ganho Muscular</div>
                    <div className="text-sm text-gray-500">Aumentar massa muscular</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="maintenance" id="maintenance" />
                  <Label htmlFor="maintenance" className="cursor-pointer flex-1">
                    <div className="font-medium">Manutenção</div>
                    <div className="text-sm text-gray-500">Manter peso e forma atual</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="endurance" id="endurance" />
                  <Label htmlFor="endurance" className="cursor-pointer flex-1">
                    <div className="font-medium">Resistência</div>
                    <div className="text-sm text-gray-500">Melhorar condicionamento físico</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Passo 2: Nível de Condicionamento */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold">Qual seu nível de condicionamento?</h3>
              </div>
              <RadioGroup
                value={quizData.fitness_level}
                onValueChange={(value) => setQuizData({ ...quizData, fitness_level: value })}
              >
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="beginner" id="beginner" />
                  <Label htmlFor="beginner" className="cursor-pointer flex-1">
                    <div className="font-medium">Iniciante</div>
                    <div className="text-sm text-gray-500">Pouca ou nenhuma experiência</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="intermediate" id="intermediate" />
                  <Label htmlFor="intermediate" className="cursor-pointer flex-1">
                    <div className="font-medium">Intermediário</div>
                    <div className="text-sm text-gray-500">Treino regular há alguns meses</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="advanced" id="advanced" />
                  <Label htmlFor="advanced" className="cursor-pointer flex-1">
                    <div className="font-medium">Avançado</div>
                    <div className="text-sm text-gray-500">Treino consistente há anos</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Passo 3: Frequência de Treino */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold">Com que frequência você treina?</h3>
              </div>
              <RadioGroup
                value={quizData.workout_frequency}
                onValueChange={(value) => setQuizData({ ...quizData, workout_frequency: value })}
              >
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="1-2_days" id="1-2_days" />
                  <Label htmlFor="1-2_days" className="cursor-pointer flex-1">
                    <div className="font-medium">1-2 dias por semana</div>
                    <div className="text-sm text-gray-500">Iniciando ou mantendo ativo</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="3-4_days" id="3-4_days" />
                  <Label htmlFor="3-4_days" className="cursor-pointer flex-1">
                    <div className="font-medium">3-4 dias por semana</div>
                    <div className="text-sm text-gray-500">Rotina regular de treinos</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="5-6_days" id="5-6_days" />
                  <Label htmlFor="5-6_days" className="cursor-pointer flex-1">
                    <div className="font-medium">5-6 dias por semana</div>
                    <div className="text-sm text-gray-500">Treino intenso e dedicado</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <RadioGroupItem value="daily" id="daily" />
                  <Label htmlFor="daily" className="cursor-pointer flex-1">
                    <div className="font-medium">Todos os dias</div>
                    <div className="text-sm text-gray-500">Atleta ou entusiasta dedicado</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Passo 4: Atividades Preferidas */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Quais atividades você prefere?</h3>
              <p className="text-sm text-gray-500 mb-4">Selecione todas que se aplicam</p>
              <div className="space-y-3">
                {[
                  { id: 'cardio', label: 'Cardio (corrida, ciclismo, natação)' },
                  { id: 'strength', label: 'Musculação e treino de força' },
                  { id: 'yoga', label: 'Yoga e alongamento' },
                  { id: 'hiit', label: 'HIIT (treino intervalado de alta intensidade)' },
                  { id: 'sports', label: 'Esportes (futebol, basquete, tênis)' },
                  { id: 'dance', label: 'Dança e aulas em grupo' },
                  { id: 'outdoor', label: 'Atividades ao ar livre (trilha, escalada)' },
                  { id: 'martial_arts', label: 'Artes marciais' },
                ].map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                    onClick={() => toggleActivity(activity.id)}
                  >
                    <Checkbox
                      id={activity.id}
                      checked={quizData.preferred_activities.includes(activity.id)}
                      onCheckedChange={() => toggleActivity(activity.id)}
                    />
                    <Label htmlFor={activity.id} className="cursor-pointer flex-1">
                      {activity.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Passo 5: Condições de Saúde */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Possui alguma condição de saúde?</h3>
              <p className="text-sm text-gray-500 mb-4">Selecione todas que se aplicam (opcional)</p>
              <div className="space-y-3">
                {[
                  { id: 'none', label: 'Nenhuma' },
                  { id: 'joint_pain', label: 'Dores articulares' },
                  { id: 'back_pain', label: 'Dores nas costas' },
                  { id: 'heart_condition', label: 'Condição cardíaca' },
                  { id: 'diabetes', label: 'Diabetes' },
                  { id: 'asthma', label: 'Asma' },
                  { id: 'injury_recovery', label: 'Recuperação de lesão' },
                  { id: 'pregnancy', label: 'Gravidez' },
                ].map((condition) => (
                  <div
                    key={condition.id}
                    className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                    onClick={() => toggleHealthCondition(condition.id)}
                  >
                    <Checkbox
                      id={condition.id}
                      checked={quizData.health_conditions.includes(condition.id)}
                      onCheckedChange={() => toggleHealthCondition(condition.id)}
                    />
                    <Label htmlFor={condition.id} className="cursor-pointer flex-1">
                      {condition.label}
                    </Label>
                  </div>
                ))}
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mt-6">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  💡 <strong>Dica:</strong> Essas informações nos ajudam a personalizar suas recomendações de treino e garantir sua segurança.
                </p>
              </div>
            </div>
          )}

          {/* Botões de Navegação */}
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>

            {currentStep < totalSteps ? (
              <Button
                onClick={handleNext}
                disabled={
                  (currentStep === 1 && !quizData.primary_goal) ||
                  (currentStep === 2 && !quizData.fitness_level) ||
                  (currentStep === 3 && !quizData.workout_frequency) ||
                  (currentStep === 4 && quizData.preferred_activities.length === 0)
                }
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                Próximo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  'Finalizar'
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
