'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Trash2, Dumbbell } from 'lucide-react';
import { toast } from 'sonner';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
}

const muscleGroups = [
  'Peito',
  'Costas',
  'Pernas',
  'Ombros',
  'Braços',
  'Abdômen',
  'Cardio',
  'Full Body'
];

const commonExercises = {
  'Peito': ['Supino Reto', 'Supino Inclinado', 'Crucifixo', 'Peck Deck', 'Flexões'],
  'Costas': ['Puxada Frontal', 'Remada Curvada', 'Remada Unilateral', 'Pull Down', 'Face Pull'],
  'Pernas': ['Agachamento', 'Leg Press', 'Extensão de Quadril', 'Flexão de Pernas', 'Passada'],
  'Ombros': ['Elevação Lateral', 'Elevação Frontal', 'Remada Alta', 'Desenvolvimento'],
  'Braços': ['Rosca Direta', 'Rosca Martelo', 'Tríceps Corda', 'Tríceps Francês', 'Tríceps Testa'],
  'Abdômen': ['Abdominal', 'Prancha', 'Russian Twist', 'Leg Raise', 'Bicycle Crunch'],
  'Cardio': ['Corrida', 'Bicicleta', 'Elíptico', 'Escada', 'Burpees'],
  'Full Body': ['Agachamento', 'Supino', 'Puxada', 'Rosca', 'Tríceps']
};

export default function CriarTreinoPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const [workoutName, setWorkoutName] = useState('');
  const [selectedMuscleGroups, setSelectedMuscleGroups] = useState<string[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentExercise, setCurrentExercise] = useState({
    name: '',
    sets: 3,
    reps: 12,
    weight: 0
  });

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

  const addMuscleGroup = (group: string) => {
    if (!selectedMuscleGroups.includes(group)) {
      setSelectedMuscleGroups([...selectedMuscleGroups, group]);
    }
  };

  const removeMuscleGroup = (group: string) => {
    setSelectedMuscleGroups(selectedMuscleGroups.filter(g => g !== group));
  };

  const addExercise = () => {
    if (!currentExercise.name.trim()) {
      toast.error('Nome do exercício é obrigatório');
      return;
    }

    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: currentExercise.name,
      sets: currentExercise.sets,
      reps: currentExercise.reps,
      weight: currentExercise.weight || 0
    };

    setExercises([...exercises, newExercise]);
    setCurrentExercise({ name: '', sets: 3, reps: 12, weight: 0 });
  };

  const removeExercise = (id: string) => {
    setExercises(exercises.filter(ex => ex.id !== id));
  };

  const selectCommonExercise = (exercise: string) => {
    setCurrentExercise(prev => ({ ...prev, name: exercise }));
  };

  const saveWorkout = async () => {
    if (!userId) return;

    if (!workoutName.trim()) {
      toast.error('Nome do treino é obrigatório');
      return;
    }

    if (selectedMuscleGroups.length === 0) {
      toast.error('Selecione pelo menos um grupo muscular');
      return;
    }

    if (exercises.length === 0) {
      toast.error('Adicione pelo menos um exercício');
      return;
    }

    setLoading(true);

    try {
      // Criar o treino
      const { data: workout, error: workoutError } = await supabase
        .from('workouts')
        .insert({
          user_id: userId,
          name: workoutName,
          muscle_group: selectedMuscleGroups.join(', '),
          exercises_count: exercises.length,
          estimated_duration: Math.max(30, exercises.length * 5), // Estimativa básica
          day_of_week: null, // Será atribuído no planejamento semanal
          is_completed: false
        })
        .select()
        .single();

      if (workoutError) throw workoutError;

      // Adicionar exercícios
      const exercisesData = exercises.map((ex, index) => ({
        workout_id: workout.id,
        exercise_name: ex.name,
        sets: ex.sets,
        reps: ex.reps,
        weight: ex.weight || 0,
        order_index: index
      }));

      const { error: exercisesError } = await supabase
        .from('workout_exercises')
        .insert(exercisesData);

      if (exercisesError) throw exercisesError;

      toast.success('Treino criado com sucesso!');
      router.push('/treinos');
    } catch (error) {
      console.error('Erro ao salvar treino:', error);
      toast.error('Erro ao salvar treino');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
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
                  Criar Treino
                </h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Nome do Treino */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Nome do Treino</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Ex: Treino de Peito + Tríceps"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              className="text-lg"
            />
          </CardContent>
        </Card>

        {/* Grupos Musculares */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Grupos Musculares</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {muscleGroups.map((group) => (
                <Button
                  key={group}
                  variant={selectedMuscleGroups.includes(group) ? "default" : "outline"}
                  size="sm"
                  onClick={() => selectedMuscleGroups.includes(group) ? removeMuscleGroup(group) : addMuscleGroup(group)}
                  className={selectedMuscleGroups.includes(group) ? "bg-purple-600 hover:bg-purple-700" : ""}
                >
                  {group}
                </Button>
              ))}
            </div>
            {selectedMuscleGroups.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <span className="text-sm text-gray-600">Selecionados:</span>
                {selectedMuscleGroups.map((group) => (
                  <span key={group} className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-sm">
                    {group}
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Adicionar Exercícios */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Exercícios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Sugestões de exercícios baseadas nos grupos selecionados */}
            {selectedMuscleGroups.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Sugestões de exercícios:</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedMuscleGroups.flatMap(group =>
                    commonExercises[group as keyof typeof commonExercises] || []
                  ).map((exercise) => (
                    <Button
                      key={exercise}
                      variant="outline"
                      size="sm"
                      onClick={() => selectCommonExercise(exercise)}
                      className="text-xs"
                    >
                      {exercise}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Formulário para adicionar exercício */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <Label htmlFor="exercise-name">Nome do Exercício</Label>
                <Input
                  id="exercise-name"
                  placeholder="Ex: Supino Reto"
                  value={currentExercise.name}
                  onChange={(e) => setCurrentExercise(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="sets">Séries</Label>
                <Input
                  id="sets"
                  type="number"
                  min="1"
                  value={currentExercise.sets}
                  onChange={(e) => setCurrentExercise(prev => ({ ...prev, sets: parseInt(e.target.value) || 1 }))}
                />
              </div>
              <div>
                <Label htmlFor="reps">Repetições</Label>
                <Input
                  id="reps"
                  type="number"
                  min="1"
                  value={currentExercise.reps}
                  onChange={(e) => setCurrentExercise(prev => ({ ...prev, reps: parseInt(e.target.value) || 1 }))}
                />
              </div>
            </div>

            <Button onClick={addExercise} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Exercício
            </Button>
          </CardContent>
        </Card>

        {/* Lista de Exercícios */}
        {exercises.length > 0 && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Exercícios Adicionados ({exercises.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {exercises.map((exercise) => (
                  <div key={exercise.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{exercise.name}</p>
                      <p className="text-sm text-gray-600">
                        {exercise.sets} séries × {exercise.reps} reps
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeExercise(exercise.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Botão Salvar */}
        <Button
          onClick={saveWorkout}
          disabled={loading}
          className="w-full h-14 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 hover:from-purple-600 hover:via-blue-600 hover:to-cyan-600 text-white font-bold text-lg rounded-xl shadow-lg"
        >
          {loading ? 'Salvando...' : 'Salvar Treino'}
        </Button>
      </main>
    </div>
  );
}