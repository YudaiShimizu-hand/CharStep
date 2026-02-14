-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name TEXT,
  total_points INTEGER DEFAULT 0 NOT NULL,
  current_streak INTEGER DEFAULT 0 NOT NULL,
  longest_streak INTEGER DEFAULT 0 NOT NULL,
  is_premium BOOLEAN DEFAULT FALSE NOT NULL,
  premium_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  genre TEXT NOT NULL CHECK (genre IN ('dream', 'goal', 'daily')),
  points INTEGER NOT NULL DEFAULT 1,
  repeat_type TEXT NOT NULL DEFAULT 'none' CHECK (repeat_type IN ('none', 'daily', 'weekly', 'until_date')),
  repeat_days INTEGER[], -- 0=Sun, 1=Mon, ..., 6=Sat for weekly repeat
  due_date DATE,
  is_evolution_task BOOLEAN DEFAULT FALSE NOT NULL,
  evolution_character_id UUID,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Task history table
CREATE TABLE task_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'expired')),
  completed_at TIMESTAMPTZ,
  points_earned INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Characters master table
CREATE TABLE characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  rarity INTEGER NOT NULL CHECK (rarity BETWEEN 1 AND 5),
  element TEXT,
  is_initial BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Character levels table (images and exp requirements per level)
CREATE TABLE character_levels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE NOT NULL,
  level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 10),
  image_url TEXT NOT NULL,
  required_exp INTEGER NOT NULL,
  is_evolved BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE (character_id, level)
);

-- User characters table (owned characters with progress)
CREATE TABLE user_characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE NOT NULL,
  current_level INTEGER DEFAULT 1 NOT NULL CHECK (current_level BETWEEN 1 AND 10),
  current_exp INTEGER DEFAULT 0 NOT NULL,
  is_evolved BOOLEAN DEFAULT FALSE NOT NULL,
  evolved_at TIMESTAMPTZ,
  is_main BOOLEAN DEFAULT FALSE NOT NULL,
  obtained_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE (user_id, character_id)
);

-- Add foreign key for evolution_character_id in tasks
ALTER TABLE tasks ADD CONSTRAINT fk_evolution_character
  FOREIGN KEY (evolution_character_id) REFERENCES user_characters(id) ON DELETE SET NULL;

-- Indexes for better query performance
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_user_active ON tasks(user_id, is_active);
CREATE INDEX idx_task_history_user_id ON task_history(user_id);
CREATE INDEX idx_task_history_task_id ON task_history(task_id);
CREATE INDEX idx_task_history_created_at ON task_history(created_at);
CREATE INDEX idx_user_characters_user_id ON user_characters(user_id);
CREATE INDEX idx_user_characters_main ON user_characters(user_id, is_main);
CREATE INDEX idx_character_levels_character_id ON character_levels(character_id);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE character_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_characters ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Tasks policies
CREATE POLICY "Users can view own tasks" ON tasks
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tasks" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own tasks" ON tasks
  FOR DELETE USING (auth.uid() = user_id);

-- Task history policies
CREATE POLICY "Users can view own task history" ON task_history
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own task history" ON task_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Characters policies (read-only for all users)
CREATE POLICY "Anyone can view characters" ON characters
  FOR SELECT USING (true);

-- Character levels policies (read-only for all users)
CREATE POLICY "Anyone can view character levels" ON character_levels
  FOR SELECT USING (true);

-- User characters policies
CREATE POLICY "Users can view own characters" ON user_characters
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own characters" ON user_characters
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own characters" ON user_characters
  FOR UPDATE USING (auth.uid() = user_id);

-- Functions

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_characters_updated_at
  BEFORE UPDATE ON user_characters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate points based on genre
CREATE OR REPLACE FUNCTION public.get_task_points(task_genre TEXT)
RETURNS INTEGER AS $$
BEGIN
  RETURN CASE task_genre
    WHEN 'dream' THEN 10
    WHEN 'goal' THEN 5
    WHEN 'daily' THEN 1
    ELSE 1
  END;
END;
$$ LANGUAGE plpgsql;

-- Function to assign initial character to new user
CREATE OR REPLACE FUNCTION public.assign_initial_character()
RETURNS TRIGGER AS $$
DECLARE
  initial_char_id UUID;
BEGIN
  -- Get a random initial character
  SELECT id INTO initial_char_id FROM characters
  WHERE is_initial = TRUE
  ORDER BY RANDOM()
  LIMIT 1;

  IF initial_char_id IS NOT NULL THEN
    INSERT INTO user_characters (user_id, character_id, is_main)
    VALUES (NEW.user_id, initial_char_id, TRUE);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to assign initial character when profile is created
CREATE TRIGGER on_profile_created_assign_character
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION assign_initial_character();

-- Function to atomically increment user points
CREATE OR REPLACE FUNCTION public.increment_points(user_id_input UUID, points_to_add INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles
  SET total_points = total_points + points_to_add
  WHERE user_id = user_id_input;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
