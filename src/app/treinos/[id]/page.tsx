'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, CheckCircle2, Clock, Dumbbell, Play, Pause } from 'lucide-react';
import { toast } from 'sonner';

interface Workout {
  id: string;
  name: string;
  muscle_group: string;
  exercises_count: number;
  estimated_duration: number;
}

interface WorkoutExercise {
  id: string;
  exercise_name: string;
  sets: number;
  reps: number;
  weight: number;
  order_index: number;
}

interface ExerciseSession {
  id: string;
  exercise_name: string;
  sets: number;
  reps: number;
  weight: number;
  completed: boolean;
  actual_sets?: number;
  actual_reps?: number;
  actual_weight?: number;
}

export default function TreinoSessionPage() {
  const router = useRouter();
  const params = useParams();
  const workoutId = params.id as string;

  const [userId, setUserId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [exerciseSessions, setExerciseSessions] = useState<ExerciseSession[]>([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth');
        return;
      }
      setUserId(session.user.id);
      await loadWorkout(session.user.id);
    };
    loadData();
  }, [router, workoutId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, startTime]);

  const loadWorkout = async (uid: string) => {
    try {
      // Carregar dados do treino
      const { data: workoutData, error: workoutError } = await supabase
        .from('workouts')
        .select('*')
        .eq('id', workoutId)
        .eq('user_id', uid)
        .single();

      if (workoutError) throw workoutError;

      setWorkout(workoutData);

      // Carregar exercícios
      const { data: exercisesData, error: exercisesError } = await supabase
        .from('workout_exercises')
        .select('*')
        .eq('workout_id', workoutId)
        .order('order_index', { ascending: true });

      if (exercisesError) throw exercisesError;

      setExercises(exercisesData || []);

      // Inicializar sessões dos exercícios
      const sessions = (exercisesData || []).map((ex) => ({
        id: ex.id,
        exercise_name: ex.exercise_name,
        sets: ex.sets,
        reps: ex.reps,
        weight: ex.weight || 0,
        completed: false,
        actual_sets: ex.sets,
        actual_reps: ex.reps,
        actual_weight: ex.weight || 0
      }));

      setExerciseSessions(sessions);
    } catch (error) {
      console.error('Erro ao carregar treino:', error);
      toast.error('Erro ao carregar treino');
    } finally {
      setLoading(false);
    }
  };

  const startWorkout = () => {
    setStartTime(new Date());
    setIsActive(true);
  };

  const pauseWorkout = () => {
    setIsActive(false);
  };

  const resumeWorkout = () => {
    setIsActive(true);
  };

  const updateExerciseSession = (index: number, updates: Partial<ExerciseSession>) => {
    setExerciseSessions(prev =>
      prev.map((session, i) =>
        i === index ? { ...session, ...updates } : session
      )
    );
  };

  const completeExercise = (index: number) => {
    updateExerciseSession(index, { completed: true });
    if (index < exerciseSessions.length - 1) {
      setCurrentExerciseIndex(index + 1);
    }
  };

  const finishWorkout = async () => {
    if (!userId || !workout) return;

    const endTime = new Date();
    const duration = startTime ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000 / 60) : 0;

    // Calcular volume total
    const totalVolume = exerciseSessions.reduce((total, session) => {
      return total + (session.actual_reps || session.reps) * (session.actual_weight || session.weight);
    }, 0);

    try {
      // Salvar histórico do treino
      const { error: historyError } = await supabase
        .from('workout_history')
        .insert({
          user_id: userId,
          workout_id: workout.id,
          workout_name: workout.name,
          total_volume: totalVolume,
          duration_minutes: duration
        });

      if (historyError) throw historyError;

      // Salvar registros de performance
      const performanceData = exerciseSessions.map((session) => ({
        user_id: userId,
        exercise_name: session.exercise_name,
        weight: session.actual_weight || session.weight,
        reps: session.actual_reps || session.reps,
        sets: session.actual_sets || session.sets
      }));

      const { error: performanceError } = await supabase
        .from('performance_records')
        .insert(performanceData);

      if (performanceError) throw performanceError;

      // Marcar treino como completo
      const { error: updateError } = await supabase
        .from('workouts')
        .update({
          is_completed: true,
          completed_at: endTime.toISOString()
        })
        .eq('id', workout.id);

      if (updateError) throw updateError;

      toast.success('Treino concluído com sucesso! 🎉');
      router.push('/dashboard');
    } catch (error) {
      console.error('Erro ao finalizar treino:', error);
      toast.error('Erro ao salvar treino');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50">
        <p>Treino não encontrado</p>
      </div>
    );
  }

  const currentSession = exerciseSessions[currentExerciseIndex];
  const completedCount = exerciseSessions.filter(s => s.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="text-gray-600"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  {workout.name}
                </h1>
                <p className="text-xs text-gray-500">
                  {completedCount}/{exerciseSessions.length} exercícios • {workout.muscle_group}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-mono">{formatTime(elapsedTime)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Controles do Treino */}
        {!startTime && (
          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 text-white">
            <CardContent className="p-6 text-center">
              <h2 className="text-2xl font-bold mb-4">Pronto para começar?</h2>
              <p className="text-purple-100 mb-6">
                Você tem {exerciseSessions.length} exercícios para completar
              </p>
              <Button
                onClick={startWorkout}
                className="bg-white text-purple-600 hover:bg-gray-100 font-bold text-lg h-14 px-8 rounded-xl"
              >
                <Play className="w-5 h-5 mr-2" />
                Iniciar Treino
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Exercício Atual */}
        {startTime && currentSession && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Dumbbell className="w-5 h-5" />
                  {currentSession.exercise_name}
                </CardTitle>
                <span className="text-sm text-gray-500">
                  {currentExerciseIndex + 1} de {exerciseSessions.length}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Séries</Label>
                  <Input
                    type="number"
                    value={currentSession.actual_sets}
                    onChange={(e) => updateExerciseSession(currentExerciseIndex, {
                      actual_sets: parseInt(e.target.value) || 1
                    })}
                    className="text-center text-lg font-bold"
                  />
                </div>
                <div>
                  <Label>Repetições</Label>
                  <Input
                    type="number"
                    value={currentSession.actual_reps}
                    onChange={(e) => updateExerciseSession(currentExerciseIndex, {
                      actual_reps: parseInt(e.target.value) || 1
                    })}
                    className="text-center text-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <Label>Peso (kg)</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={currentSession.actual_weight}
                  onChange={(e) => updateExerciseSession(currentExerciseIndex, {
                    actual_weight: parseFloat(e.target.value) || 0
                  })}
                  className="text-center text-lg font-bold"
                />
              </div>

              <Button
                onClick={() => completeExercise(currentExerciseIndex)}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold h-12"
              >
                <CheckCircle2 className="w-5 h-5 mr-2" />
                Concluir Exercício
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Progresso dos Exercícios */}
        {startTime && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Progresso do Treino</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {exerciseSessions.map((session, index) => (
                  <div
                    key={session.id}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      session.completed
                        ? 'bg-green-50 border border-green-200'
                        : index === currentExerciseIndex
                        ? 'bg-purple-50 border border-purple-200'
                        : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {session.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <div className={`w-5 h-5 rounded-full border-2 ${
                          index === currentExerciseIndex ? 'border-purple-600' : 'border-gray-300'
                        }`} />
                      )}
                      <span className={`font-medium ${
                        session.completed ? 'text-green-700' : index === currentExerciseIndex ? 'text-purple-700' : 'text-gray-700'
                      }`}>
                        {session.exercise_name}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {session.actual_sets || session.sets}×{session.actual_reps || session.reps}
                      {session.actual_weight ? ` @ ${session.actual_weight}kg` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Controles Finais */}
        {startTime && completedCount === exerciseSessions.length && (
          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
            <CardContent className="p-6 text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-green-900 mb-2">
                Treino Concluído! 🎉
              </h3>
              <p className="text-green-700 mb-6">
                Tempo total: {formatTime(elapsedTime)}
              </p>
              <Button
                onClick={finishWorkout}
                className="bg-green-600 hover:bg-green-700 text-white font-bold text-lg h-14 px-8 rounded-xl"
              >
                Finalizar Treino
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Controles de Pausa */}
        {startTime && completedCount < exerciseSessions.length && (
          <div className="flex gap-3">
            {isActive ? (
              <Button
                onClick={pauseWorkout}
                variant="outline"
                className="flex-1 h-12"
              >
                <Pause className="w-4 h-4 mr-2" />
                Pausar
              </Button>
            ) : (
              <Button
                onClick={resumeWorkout}
                className="flex-1 h-12 bg-purple-600 hover:bg-purple-700"
              >
                <Play className="w-4 h-4 mr-2" />
                Continuar
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}