import { useEffect } from 'react';
import { useAuthStore, useTaskStore, useCharacterStore } from '@/src/stores';

export function useAppInit() {
  const { user, isInitialized } = useAuthStore();
  const { fetchTasks } = useTaskStore();
  const { fetchCharacters, fetchUserCharacters } = useCharacterStore();

  useEffect(() => {
    if (isInitialized && user) {
      // Load initial data
      Promise.all([
        fetchTasks(),
        fetchCharacters(),
        fetchUserCharacters(),
      ]);
    }
  }, [isInitialized, user]);
}
