'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Calendar, Plus, Dumbbell, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Workout {
  id: string;
  name: string;
  muscle_group: string;
  exercises_count: number;
  estimated_duration: number;
  day_of_week: number;
  is_completed: boolean;
}

const workoutSuggestions = [
  { name: 'Push (Peito + Tríceps + Ombros)', muscle_group: 'Peito, Tríceps, Ombros', exercises_count: 8, duration: 45 },
  { name: 'Pull (Costas + Bíceps)', muscle_group: 'Costas, Bíceps', exercises_count: 7, duration: 40 },
  { name: 'Legs (Pernas)', muscle_group: 'Quadríceps, Posterior, Panturrilha', exercises_count: 6, duration: 50 },
  { name: 'Full Body', muscle_group: 'Todo o corpo', exercises_count: 9, duration: 55 },
  { name: 'Upper Body', muscle_group: 'Parte superior', exercises_count: 8, duration: 45 },
  { name: 'Lower Body', muscle_group: 'Parte inferior', exercises_count: 7, duration: 50 },
];

export default function TreinosPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string>('');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [weeklyPlan, setWeeklyPlan] = useState<(Workout | null)[]>(Array(7).fill(null));

  const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  useEffect(() => {
    const loadData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth');
        return;
      }
      setUserId(session.user.id);
      await loadWorkouts(session.user.id);
    };
    loadData();
  }, [router]);

  const loadWorkouts = async (uid: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', uid)
        .order('day_of_week', { ascending: true });

      if (error) throw error;
      setWorkouts(data || []);
    } catch (error) {
      console.error('Erro ao carregar treinos:', error);
      toast.error('Erro ao carregar treinos');
    } finally {
      setLoading(false);
    }
  };

  const createWorkout = async (workoutData: any, dayIndex: number) => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('workouts')
        .insert({
          user_id: userId,
          name: workoutData.name,
          muscle_group: workoutData.muscle_group,
          exercises_count: workoutData.exercises_count,
          estimated_duration: workoutData.duration,
          day_of_week: dayIndex,
          is_completed: false
        })
        .select()
        .single();

      if (error) throw error;

      // Criar exercícios padrão para o treino
      await createDefaultExercises(data.id, workoutData.name);

      toast.success('Treino adicionado ao plano!');
      await loadWorkouts(userId);
    } catch (error) {
      console.error('Erro ao criar treino:', error);
      toast.error('Erro ao criar treino');
    }
  };

  const createDefaultExercises = async (workoutId: string, workoutName: string) => {
    const exercisesMap: { [key: string]: any[] } = {
      'Push (Peito + Tríceps + Ombros)': [
        { name: 'Supino Reto', sets: 4, reps: 10 },
        { name: 'Supino Inclinado', sets: 3, reps: 12 },
        { name: 'Crucifixo', sets: 3, reps: 12 },
        { name: 'Tríceps Corda', sets: 3, reps: 12 },
        { name: 'Tríceps Francês', sets: 3, reps: 10 },
        { name: 'Elevação Lateral', sets: 3, reps: 15 },
        { name: 'Elevação Frontal', sets: 3, reps: 12 },
        { name: 'Remada Alta', sets: 3, reps: 12 }
      ],
      'Pull (Costas + Bíceps)': [
        { name: 'Puxada Frontal', sets: 4, reps: 10 },
        { name: 'Remada Curvada', sets: 3, reps: 12 },
        { name: 'Remada Unilateral', sets: 3, reps: 10 },
        { name: 'Rosca Direta', sets: 3, reps: 12 },
        { name: 'Rosca Martelo', sets: 3, reps: 10 },
        { name: 'Encolhimento', sets: 3, reps: 15 },
        { name: 'Face Pull', sets: 3, reps: 12 }
      ],
      'Legs (Pernas)': [
        { name: 'Agachamento', sets: 4, reps: 8 },
        { name: 'Leg Press', sets: 3, reps: 12 },
        { name: 'Extensão de Quadril', sets: 3, reps: 12 },
        { name: 'Flexão de Pernas', sets: 3, reps: 12 },
        { name: 'Elevação de Panturrilha', sets: 3, reps: 15 },
        { name: 'Passada', sets: 3, reps: 10 }
      ],
      'Full Body': [
        { name: 'Agachamento', sets: 3, reps: 10 },
        { name: 'Supino Reto', sets: 3, reps: 10 },
        { name: 'Puxada Frontal', sets: 3, reps: 10 },
        { name: 'Remada Curvada', sets: 3, reps: 10 },
        { name: 'Rosca Direta', sets: 3, reps: 12 },
        { name: 'Tríceps Corda', sets: 3, reps: 12 },
        { name: 'Elevação Lateral', sets: 3, reps: 15 },
        { name: 'Elevação de Panturrilha', sets: 3, reps: 15 },
        { name: 'Abdominal', sets: 3, reps: 20 }
      ]
    };

    const exercises = exercisesMap[workoutName] || [
      { name: 'Exercício 1', sets: 3, reps: 12 },
      { name: 'Exercício 2', sets: 3, reps: 12 },
      { name: 'Exercício 3', sets: 3, reps: 12 }
    ];

    const exercisesData = exercises.map((ex, index) => ({
      workout_id: workoutId,
      exercise_name: ex.name,
      sets: ex.sets,
      reps: ex.reps,
      order_index: index
    }));

    const { error } = await supabase
      .from('workout_exercises')
      .insert(exercisesData);

    if (error) throw error;
  };

  const removeWorkoutFromDay = async (dayIndex: number) => {
    const workout = workouts.find(w => w.day_of_week === dayIndex);
    if (!workout) return;

    try {
      const { error } = await supabase
        .from('workouts')
        .delete()
        .eq('id', workout.id);

      if (error) throw error;

      toast.success('Treino removido do plano');
      await loadWorkouts(userId);
    } catch (error) {
      console.error('Erro ao remover treino:', error);
      toast.error('Erro ao remover treino');
    }
  };

  const startWorkout = (workoutId: string) => {
    router.push(`/treinos/${workoutId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 pb-24">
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
              <div className="bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 p-2.5 rounded-2xl shadow-lg">
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  Meus Treinos
                </h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">

        {/* Botão Criar Plano */}
        <Button
          onClick={() => setShowPlanModal(true)}
          className="w-full h-14 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 hover:from-purple-600 hover:via-blue-600 hover:to-cyan-600 text-white font-bold text-lg rounded-xl shadow-lg"
        >
          <Plus className="w-5 h-5 mr-2" />
          Criar Plano Semanal
        </Button>

        {/* Lista de Treinos */}
        {workouts.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Dumbbell className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Nenhum treino criado
              </h3>
              <p className="text-gray-500 mb-6">
                Cria o teu primeiro plano semanal para começar a tua jornada fitness
              </p>
              <Button
                onClick={() => setShowPlanModal(true)}
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold"
              >
                <Plus className="w-5 h-5 mr-2" />
                Criar Plano Semanal
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {workouts.map((workout) => (
              <Card key={workout.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {workout.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {workout.muscle_group}
                      </p>
                    </div>
                    {workout.is_completed && (
                      <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                        Completo
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-6 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{daysOfWeek[workout.day_of_week]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dumbbell className="w-4 h-4" />
                      <span>{workout.exercises_count} exercícios</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => startWorkout(workout.id)}
                    disabled={workout.is_completed}
                    className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold h-12 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Dumbbell className="w-5 h-5 mr-2" />
                    {workout.is_completed ? 'Treino Completo' : 'Iniciar Treino'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Modal de Planejamento Semanal */}
        {showPlanModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Planejar Semana
                  </CardTitle>
                  <Button variant="ghost" onClick={() => setShowPlanModal(false)}>
                    ✕
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Dias da Semana */}
                <div className="grid gap-4">
                  {daysOfWeek.map((day, index) => {
                    const workout = workouts.find(w => w.day_of_week === index);
                    return (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-lg">{day}</h3>
                          {workout ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => removeWorkoutFromDay(index)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          ) : (
                            <span className="text-sm text-gray-500">Dia de descanso</span>
                          )}
                        </div>

                        {workout ? (
                          <div className="bg-blue-50 p-3 rounded">
                            <p className="font-medium">{workout.name}</p>
                            <p className="text-sm text-gray-600">{workout.muscle_group}</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600">Sugestões de treino:</p>
                            <div className="flex flex-wrap gap-2">
                              {workoutSuggestions.map((suggestion, sIndex) => (
                                <Button
                                  key={sIndex}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => createWorkout(suggestion, index)}
                                  className="text-xs"
                                >
                                  {suggestion.name.split(' ')[0]}
                                </Button>
                              ))}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push('/treinos/criar')}
                                className="text-xs"
                              >
                                Personalizado
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => setShowPlanModal(false)}
                    className="flex-1"
                  >
                    Salvar Plano
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

      </main>
    </div>
  );
}