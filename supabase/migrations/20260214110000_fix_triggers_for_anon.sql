-- Drop the problematic trigger chain and recreate with better error handling
DROP TRIGGER IF EXISTS on_profile_created_assign_character ON profiles;

-- Recreate assign_initial_character with error handling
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
    VALUES (NEW.user_id, initial_char_id, TRUE)
    ON CONFLICT (user_id, character_id) DO NOTHING;
  END IF;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Don't fail user creation if character assignment fails
  RAISE WARNING 'assign_initial_character failed: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
CREATE TRIGGER on_profile_created_assign_character
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION assign_initial_character();
