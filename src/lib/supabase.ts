import { createClient } from '@supabase/supabase-js';

// Variáveis de ambiente - Next.js injeta NEXT_PUBLIC_* no cliente
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Validação das variáveis obrigatórias
if (!supabaseUrl || supabaseUrl === '') {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL não está configurada!');
  throw new Error('NEXT_PUBLIC_SUPABASE_URL is required. Por favor, configure no arquivo .env.local');
}

if (!supabaseAnonKey || supabaseAnonKey === '') {
  console.error('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY não está configurada!');
  throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is required. Por favor, configure no arquivo .env.local');
}

// Cliente para uso no cliente (browser)
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

// Cliente para uso no servidor (com service role key)
// Só inicializa se estiver no servidor
export const getSupabaseAdmin = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for admin operations');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

// Tipos do banco de dados
export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type UserGoal = {
  id: string;
  user_id: string;
  goal_type: 'weight_loss' | 'muscle_gain' | 'maintenance' | 'endurance';
  fitness_level: 'beginner' | 'intermediate' | 'advanced';
  target_weight: number | null;
  current_weight: number | null;
  height: number | null;
  age: number | null;
  gender: string | null;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'very_active' | 'extra_active';
  completed_at: string;
  created_at: string;
};

export type WorkoutPlan = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration_weeks: number | null;
  is_active: boolean;
  created_at: string;
};

export type Exercise = {
  id: string;
  workout_plan_id: string;
  name: string;
  description: string | null;
  sets: number | null;
  reps: number | null;
  duration_minutes: number | null;
  calories_burned: number | null;
  day_of_week: number | null;
  order_index: number | null;
  created_at: string;
};

export type ActivityLog = {
  id: string;
  user_id: string;
  exercise_id: string | null;
  activity_type: string;
  duration_minutes: number | null;
  calories_burned: number | null;
  steps: number | null;
  distance_km: number | null;
  notes: string | null;
  completed_at: string;
  created_at: string;
};

export type MealPlan = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  daily_calories: number | null;
  daily_protein: number | null;
  daily_carbs: number | null;
  daily_fats: number | null;
  is_active: boolean;
  created_at: string;
};

export type Meal = {
  id: string;
  meal_plan_id: string;
  name: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fats: number | null;
  recipe: string | null;
  created_at: string;
};

export type FoodLog = {
  id: string;
  user_id: string;
  meal_id: string | null;
  meal_type: string | null;
  food_name: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fats: number | null;
  image_url: string | null;
  ai_analysis: string | null;
  consumed_at: string;
  created_at: string;
};

export type HealthMetric = {
  id: string;
  user_id: string;
  weight: number | null;
  body_fat_percentage: number | null;
  heart_rate: number | null;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  sleep_hours: number | null;
  stress_level: number | null;
  water_intake_ml: number | null;
  recorded_at: string;
  created_at: string;
};

export type AIConversation = {
  id: string;
  user_id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};
