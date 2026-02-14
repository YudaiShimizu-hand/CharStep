import { create } from 'zustand';
import { supabase } from '@/src/services/supabase';
import { TaskHistory, Task } from '@/src/types';
import { useAuthStore } from './authStore';

interface HistoryWithTask extends TaskHistory {
  task: Pick<Task, 'title' | 'genre'> | null;
}

interface DailyStats {
  date: string;
  completed: number;
  points: number;
}

interface HistoryState {
  history: HistoryWithTask[];
  dailyStats: DailyStats[];
  isLoading: boolean;
  error: string | null;
}

interface HistoryActions {
  fetchHistory: (limit?: number) => Promise<void>;
  fetchDailyStats: (days?: number) => Promise<void>;
  clearError: () => void;
}

type HistoryStore = HistoryState & HistoryActions;

// Demo history data
const generateDemoHistory = (): HistoryWithTask[] => {
  const now = new Date();
  return [
    {
      id: 'demo-history-1',
      task_id: 'demo-task-2',
      user_id: 'demo-user-id',
      status: 'completed',
      completed_at: now.toISOString(),
      points_earned: 5,
      created_at: now.toISOString(),
      task: { title: 'プログラミング学習', genre: 'goal' },
    },
    {
      id: 'demo-history-2',
      task_id: 'demo-task-1',
      user_id: 'demo-user-id',
      status: 'completed',
      completed_at: new Date(now.getTime() - 86400000).toISOString(),
      points_earned: 1,
      created_at: new Date(now.getTime() - 86400000).toISOString(),
      task: { title: '毎日30分読書する', genre: 'daily' },
    },
    {
      id: 'demo-history-3',
      task_id: 'demo-task-2',
      user_id: 'demo-user-id',
      status: 'completed',
      completed_at: new Date(now.getTime() - 86400000).toISOString(),
      points_earned: 5,
      created_at: new Date(now.getTime() - 86400000).toISOString(),
      task: { title: 'プログラミング学習', genre: 'goal' },
    },
    {
      id: 'demo-history-4',
      task_id: 'demo-task-1',
      user_id: 'demo-user-id',
      status: 'completed',
      completed_at: new Date(now.getTime() - 172800000).toISOString(),
      points_earned: 1,
      created_at: new Date(now.getTime() - 172800000).toISOString(),
      task: { title: '毎日30分読書する', genre: 'daily' },
    },
  ];
};

const generateDemoDailyStats = (days: number): DailyStats[] => {
  const stats: DailyStats[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Generate some random demo stats
    const completed = i < 7 ? Math.floor(Math.random() * 4) + 1 : Math.floor(Math.random() * 3);
    const points = completed * (Math.floor(Math.random() * 3) + 1);

    stats.push({ date: dateStr, completed, points });
  }

  return stats;
};

export const useHistoryStore = create<HistoryStore>((set) => ({
  history: [],
  dailyStats: [],
  isLoading: false,
  error: null,

  fetchHistory: async (limit = 50) => {
    // Demo mode
    if (useAuthStore.getState().isDemoMode) {
      set({ history: generateDemoHistory().slice(0, limit) });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('task_history')
        .select(`
          *,
          task:tasks(title, genre)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      set({ history: (data as HistoryWithTask[] | null) ?? [] });
    } catch (error) {
      set({ error: (error as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchDailyStats: async (days = 30) => {
    // Demo mode
    if (useAuthStore.getState().isDemoMode) {
      set({ dailyStats: generateDemoDailyStats(days) });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);

      const { data, error } = await supabase
        .from('task_history')
        .select('created_at, points_earned, status')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      if (error) throw error;

      const statsMap = new Map<string, DailyStats>();

      ((data as { created_at: string; points_earned: number; status: string }[] | null) ?? []).forEach(item => {
        const date = new Date(item.created_at).toISOString().split('T')[0];

        if (statsMap.has(date)) {
          const existing = statsMap.get(date)!;
          existing.completed++;
          existing.points += item.points_earned;
        } else {
          statsMap.set(date, {
            date,
            completed: 1,
            points: item.points_earned,
          });
        }
      });

      const dailyStats: DailyStats[] = [];
      const currentDate = new Date(startDate);
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      while (currentDate <= today) {
        const dateStr = currentDate.toISOString().split('T')[0];
        dailyStats.push(
          statsMap.get(dateStr) ?? { date: dateStr, completed: 0, points: 0 }
        );
        currentDate.setDate(currentDate.getDate() + 1);
      }

      set({ dailyStats });
    } catch (error) {
      set({ error: (error as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
