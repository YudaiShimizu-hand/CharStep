-- Function to atomically increment user points
CREATE OR REPLACE FUNCTION public.increment_points(user_id_input UUID, points_to_add INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles
  SET total_points = total_points + points_to_add
  WHERE user_id = user_id_input;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
