'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Camera, 
  ArrowLeft,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Flame,
  Beef,
  Wheat,
  Droplet
} from 'lucide-react';
import { toast } from 'sonner';

interface NutritionInfo {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  confidence: number;
}

export default function NutriScanPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<NutritionInfo | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/auth');
        return;
      }

      setLoading(false);
    };

    checkAuth();
  }, [router]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Preview da imagem
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Simular análise (em produção, enviaria para API de IA)
    simulateAnalysis();
  };

  const simulateAnalysis = () => {
    setScanning(true);
    setResult(null);

    // Simular delay de análise
    setTimeout(() => {
      const mockResult: NutritionInfo = {
        name: 'Prato de Frango com Arroz e Salada',
        calories: 520,
        protein: 45,
        carbs: 55,
        fats: 12,
        confidence: 87,
      };
      
      setResult(mockResult);
      setScanning(false);
      toast.success('Análise concluída com sucesso!');
    }, 2000);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const saveToLog = () => {
    toast.success('Refeição adicionada ao seu diário!');
    setTimeout(() => {
      router.push('/nutricao');
    }, 1000);
  };

  const resetScan = () => {
    setImagePreview(null);
    setResult(null);
    setScanning(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-2 rounded-xl">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Nutri Scan
                </h1>
                <p className="text-sm text-gray-500">Analise suas refeições com IA</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info Card */}
        <Card className="mb-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <Camera className="w-8 h-8 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-lg mb-2">Como funciona?</h3>
                <p className="text-sm opacity-90">
                  Tire uma foto da sua refeição e nossa IA analisará automaticamente 
                  as informações nutricionais, incluindo calorias, proteínas, carboidratos e gorduras.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upload Area */}
        {!imagePreview && (
          <Card className="border-2 border-dashed border-gray-300 dark:border-gray-600">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Envie uma foto da sua refeição</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                  Clique no botão abaixo para selecionar uma imagem
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button 
                  onClick={handleUploadClick}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Selecionar Foto
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Image Preview & Analysis */}
        {imagePreview && (
          <div className="space-y-6">
            {/* Image Preview */}
            <Card>
              <CardContent className="pt-6">
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="w-full h-64 object-cover rounded-lg"
                />
              </CardContent>
            </Card>

            {/* Scanning State */}
            {scanning && (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Analisando sua refeição...</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Nossa IA está identificando os alimentos e calculando os valores nutricionais
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Results */}
            {result && !scanning && (
              <Card className="border-2 border-green-500">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                      <CardTitle>Análise Concluída</CardTitle>
                    </div>
                    <Badge className="bg-green-500 text-white">
                      {result.confidence}% de confiança
                    </Badge>
                  </div>
                  <CardDescription className="text-lg font-medium text-gray-900 dark:text-gray-100 mt-2">
                    {result.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Calories */}
                  <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Flame className="w-5 h-5 text-orange-600" />
                        <span className="font-medium">Calorias</span>
                      </div>
                      <span className="text-2xl font-bold text-orange-600">{result.calories} kcal</span>
                    </div>
                  </div>

                  {/* Macros */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                      <Beef className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-blue-600">{result.protein}g</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Proteínas</div>
                    </div>

                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-center">
                      <Wheat className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-amber-600">{result.carbs}g</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Carboidratos</div>
                    </div>

                    <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-center">
                      <Droplet className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-600">{result.fats}g</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Gorduras</div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <Button 
                      onClick={saveToLog}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Adicionar ao Diário
                    </Button>
                    <Button 
                      onClick={resetScan}
                      variant="outline"
                      className="flex-1"
                    >
                      Nova Análise
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
