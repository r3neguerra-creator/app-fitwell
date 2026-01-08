  // Função para adicionar treino (simplificado - apenas nome por agora)
  const handleAddWorkout = async () => {
    if (!workoutName) {
      toast.error('Preenche o nome do treino');
      return;
    }

    try {
      await addWorkout(user.id, workoutName, workoutDescription);
      setWorkoutName('');
      setWorkoutDescription('');
      toast.success('Treino adicionado!');
      loadDashboardData();
    } catch (error) {
      toast.error('Erro ao adicionar treino');
    }
  };