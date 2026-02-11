import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '@/src/services/supabase';
import { Task, TaskGenre, RepeatType } from '@/src/types';

interface TaskWithTodayStatus extends Task {
  isCompletedToday: boolean;
}

interface TaskState {
  tasks: TaskWithTodayStatus[];
  todaysTasks: TaskWithTodayStatus[];
  isLoading: boolean;
  error: string | null;
}

interface TaskActions {
  fetchTasks: () => Promise<void>;
  createTask: (task: CreateTaskInput) => Promise<Task | null>;
  updateTask: (id: string, updates: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (taskId: string) => Promise<number>;
  getTodaysTasks: () => TaskWithTodayStatus[];
  clearError: () => void;
}

interface CreateTaskInput {
  title: string;
  description?: string;
  genre: TaskGenre;
  repeat_type: RepeatType;
  repeat_days?: number[];
  due_date?: string;
  is_evolution_task?: boolean;
  evolution_character_id?: string;
}

interface UpdateTaskInput {
  title?: string;
  description?: string;
  genre?: TaskGenre;
  repeat_type?: RepeatType;
  repeat_days?: number[];
  due_date?: string;
  is_active?: boolean;
}

type TaskStore = TaskState & TaskActions;

const POINTS_BY_GENRE: Record<TaskGenre, number> = {
  dream: 10,
  goal: 5,
  daily: 1,
};

// Demo tasks for when Supabase is not configured
const DEMO_TASKS: TaskWithTodayStatus[] = [
  {
    id: 'demo-task-1',
    user_id: 'demo-user-id',
    title: '毎日30分読書する',
    description: '知識を広げるために毎日読書',
    genre: 'daily',
    points: 1,
    repeat_type: 'daily',
    repeat_days: null,
    due_date: null,
    is_evolution_task: false,
    evolution_character_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    isCompletedToday: false,
  },
  {
    id: 'demo-task-2',
    user_id: 'demo-user-id',
    title: 'プログラミング学習',
    description: 'React Nativeを学ぶ',
    genre: 'goal',
    points: 5,
    repeat_type: 'daily',
    repeat_days: null,
    due_date: null,
    is_evolution_task: false,
    evolution_character_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    isCompletedToday: true,
  },
  {
    id: 'demo-task-3',
    user_id: 'demo-user-id',
    title: 'アプリをリリースする',
    description: '自分のアプリをApp Storeに公開',
    genre: 'dream',
    points: 10,
    repeat_type: 'none',
    repeat_days: null,
    due_date: null,
    is_evolution_task: false,
    evolution_character_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    isCompletedToday: false,
  },
];

const getStartOfDay = (date: Date = new Date()): Date => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
};

const getEndOfDay = (date: Date = new Date()): Date => {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
};

const isTaskDueToday = (task: Task): boolean => {
  const today = new Date();
  const dayOfWeek = today.getDay();

  switch (task.repeat_type) {
    case 'daily':
      return true;
    case 'weekly':
      return task.repeat_days?.includes(dayOfWeek) ?? false;
    case 'until_date':
      if (!task.due_date) return false;
      const dueDate = new Date(task.due_date);
      return dueDate >= getStartOfDay(today);
    case 'none':
      return true;
    default:
      return true;
  }
};

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  todaysTasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    // Demo mode
    if (!isSupabaseConfigured) {
      set({ tasks: DEMO_TASKS, todaysTasks: DEMO_TASKS });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: tasks, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (tasksError) throw tasksError;

      const todayStart = getStartOfDay().toISOString();
      const todayEnd = getEndOfDay().toISOString();

      const { data: todaysHistory, error: historyError } = await supabase
        .from('task_history')
        .select('task_id')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .gte('created_at', todayStart)
        .lte('created_at', todayEnd);

      if (historyError) throw historyError;

      const completedTaskIds = new Set(
        (todaysHistory as { task_id: string }[] | null)?.map(h => h.task_id) ?? []
      );

      const tasksWithStatus: TaskWithTodayStatus[] = ((tasks as Task[] | null) ?? []).map(task => ({
        ...task,
        isCompletedToday: completedTaskIds.has(task.id),
      }));

      const todaysTasks = tasksWithStatus.filter(isTaskDueToday);

      set({ tasks: tasksWithStatus, todaysTasks });
    } catch (error) {
      set({ error: (error as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  createTask: async (input: CreateTaskInput) => {
    // Demo mode
    if (!isSupabaseConfigured) {
      const newTask: TaskWithTodayStatus = {
        id: `demo-task-${Date.now()}`,
        user_id: 'demo-user-id',
        title: input.title,
        description: input.description ?? null,
        genre: input.genre,
        points: POINTS_BY_GENRE[input.genre],
        repeat_type: input.repeat_type,
        repeat_days: input.repeat_days ?? null,
        due_date: input.due_date ?? null,
        is_evolution_task: input.is_evolution_task ?? false,
        evolution_character_id: input.evolution_character_id ?? null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        isCompletedToday: false,
      };
      const { tasks, todaysTasks } = get();
      set({
        tasks: [newTask, ...tasks],
        todaysTasks: isTaskDueToday(newTask) ? [newTask, ...todaysTasks] : todaysTasks,
      });
      return newTask;
    }

    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const points = POINTS_BY_GENRE[input.genre];

      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: user.id,
          title: input.title,
          description: input.description ?? null,
          genre: input.genre,
          points,
          repeat_type: input.repeat_type,
          repeat_days: input.repeat_days ?? null,
          due_date: input.due_date ?? null,
          is_evolution_task: input.is_evolution_task ?? false,
          evolution_character_id: input.evolution_character_id ?? null,
          is_active: true,
        } as any)
        .select()
        .single();

      if (error) throw error;

      await get().fetchTasks();

      return data as Task;
    } catch (error) {
      set({ error: (error as Error).message });
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  updateTask: async (id: string, updates: UpdateTaskInput) => {
    // Demo mode
    if (!isSupabaseConfigured) {
      const { tasks } = get();
      const updatedTasks = tasks.map(t =>
        t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t
      );
      set({
        tasks: updatedTasks,
        todaysTasks: updatedTasks.filter(isTaskDueToday),
      });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const updateData: Record<string, unknown> = { ...updates };

      if (updates.genre) {
        updateData.points = POINTS_BY_GENRE[updates.genre];
      }

      const { error } = await supabase
        .from('tasks')
        .update(updateData as any)
        .eq('id', id);

      if (error) throw error;

      await get().fetchTasks();
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteTask: async (id: string) => {
    // Demo mode
    if (!isSupabaseConfigured) {
      const { tasks } = get();
      const updatedTasks = tasks.filter(t => t.id !== id);
      set({
        tasks: updatedTasks,
        todaysTasks: updatedTasks.filter(isTaskDueToday),
      });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { error } = await supabase
        .from('tasks')
        .update({ is_active: false } as any)
        .eq('id', id);

      if (error) throw error;

      await get().fetchTasks();
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  completeTask: async (taskId: string) => {
    // Demo mode
    if (!isSupabaseConfigured) {
      const { tasks } = get();
      const task = tasks.find(t => t.id === taskId);
      if (!task) throw new Error('Task not found');

      const updatedTasks = tasks.map(t =>
        t.id === taskId ? { ...t, isCompletedToday: true } : t
      );
      set({
        tasks: updatedTasks,
        todaysTasks: updatedTasks.filter(isTaskDueToday),
      });
      return task.points;
    }

    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const task = get().tasks.find(t => t.id === taskId);
      if (!task) throw new Error('Task not found');

      if (task.isCompletedToday) {
        throw new Error('Task already completed today');
      }

      const points = task.points;

      const { error: historyError } = await supabase
        .from('task_history')
        .insert({
          task_id: taskId,
          user_id: user.id,
          status: 'completed',
          completed_at: new Date().toISOString(),
          points_earned: points,
        } as any);

      if (historyError) throw historyError;

      const { data: profile } = await supabase
        .from('profiles')
        .select('total_points')
        .eq('user_id', user.id)
        .single();

      if (profile) {
        await supabase
          .from('profiles')
          .update({ total_points: ((profile as { total_points: number }).total_points ?? 0) + points } as any)
          .eq('user_id', user.id);
      }

      if (task.repeat_type === 'none') {
        await supabase
          .from('tasks')
          .update({ is_active: false } as any)
          .eq('id', taskId);
      }

      await get().fetchTasks();

      return points;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  getTodaysTasks: () => {
    return get().todaysTasks;
  },

  clearError: () => set({ error: null }),
}));
