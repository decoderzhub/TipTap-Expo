/*
  # Auto-create family profile on user signup

  1. Changes
    - Add trigger function to automatically create a family profile when a new user signs up
    - Family name defaults to user's email prefix (part before @)
    - Privacy level defaults to 'public'
    
  2. Security
    - Trigger runs with security definer privileges to bypass RLS during creation
    - Only creates family if one doesn't already exist for the user
*/

-- Function to create family profile automatically
CREATE OR REPLACE FUNCTION create_family_for_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  email_prefix text;
BEGIN
  -- Extract username from email (part before @)
  email_prefix := split_part(NEW.email, '@', 1);
  
  -- Create family profile if it doesn't exist
  INSERT INTO families (user_id, family_name, privacy_level)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', email_prefix || ' Family'),
    'public'
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Create unique constraint on user_id if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'families_user_id_key'
  ) THEN
    ALTER TABLE families ADD CONSTRAINT families_user_id_key UNIQUE (user_id);
  END IF;
END $$;

-- Create trigger on auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_family_for_new_user();
