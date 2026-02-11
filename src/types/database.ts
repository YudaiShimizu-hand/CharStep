export type TaskGenre = 'dream' | 'goal' | 'daily';
export type RepeatType = 'none' | 'daily' | 'weekly' | 'until_date';
export type TaskStatus = 'pending' | 'completed' | 'expired';

export interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  total_points: number;
  current_streak: number;
  longest_streak: number;
  is_premium: boolean;
  premium_expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  genre: TaskGenre;
  points: number;
  repeat_type: RepeatType;
  repeat_days: number[] | null;
  due_date: string | null;
  is_evolution_task: boolean;
  evolution_character_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskHistory {
  id: string;
  task_id: string;
  user_id: string;
  status: TaskStatus;
  completed_at: string | null;
  points_earned: number;
  created_at: string;
}

export interface Character {
  id: string;
  name: string;
  description: string | null;
  rarity: number;
  element: string | null;
  is_initial: boolean;
  created_at: string;
}

export interface CharacterLevel {
  id: string;
  character_id: string;
  level: number;
  image_url: string;
  required_exp: number;
  is_evolved: boolean;
  created_at: string;
}

export interface UserCharacter {
  id: string;
  user_id: string;
  character_id: string;
  current_level: number;
  current_exp: number;
  is_evolved: boolean;
  evolved_at: string | null;
  is_main: boolean;
  obtained_at: string;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { user_id: string };
        Update: Partial<Profile>;
      };
      tasks: {
        Row: Task;
        Insert: Partial<Task> & { user_id: string; title: string; genre: TaskGenre };
        Update: Partial<Task>;
      };
      task_history: {
        Row: TaskHistory;
        Insert: Partial<TaskHistory> & { task_id: string; user_id: string; status: TaskStatus };
        Update: Partial<TaskHistory>;
      };
      characters: {
        Row: Character;
        Insert: Partial<Character> & { name: string; rarity: number };
        Update: Partial<Character>;
      };
      character_levels: {
        Row: CharacterLevel;
        Insert: Partial<CharacterLevel> & { character_id: string; level: number; image_url: string; required_exp: number };
        Update: Partial<CharacterLevel>;
      };
      user_characters: {
        Row: UserCharacter;
        Insert: Partial<UserCharacter> & { user_id: string; character_id: string };
        Update: Partial<UserCharacter>;
      };
    };
    Functions: {
      increment_points: {
        Args: { user_id_input: string; points_to_add: number };
        Returns: void;
      };
    };
  };
}
