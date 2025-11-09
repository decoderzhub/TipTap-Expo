/*
  # DiplomaKids - Educational Savings Social Platform Schema

  ## Overview
  Complete database schema for a modern social platform focused on educational savings
  with families, children, milestones, contributions, and gamification features.

  ## New Tables

  ### `families`
  - `id` (uuid, primary key) - Unique family identifier
  - `user_id` (uuid, references auth.users) - Primary account holder
  - `family_name` (text) - Display name for the family
  - `avatar_url` (text, nullable) - Family profile picture
  - `bio` (text, nullable) - Family description
  - `privacy_level` (text) - 'public', 'friends', 'private'
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `children`
  - `id` (uuid, primary key) - Unique child identifier
  - `family_id` (uuid, references families) - Parent family
  - `first_name` (text) - Child's first name
  - `avatar_url` (text, nullable) - Child profile picture
  - `birth_date` (date) - Birth date for age calculation
  - `grade_level` (text, nullable) - Current grade (K-12)
  - `interests` (text[], nullable) - Array of interests/hobbies
  - `college_goal` (text, nullable) - Dream college or goal
  - `savings_goal` (decimal, default 0) - Target savings amount
  - `current_savings` (decimal, default 0) - Current savings balance
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `milestones`
  - `id` (uuid, primary key) - Unique milestone identifier
  - `child_id` (uuid, references children) - Associated child
  - `family_id` (uuid, references families) - Associated family
  - `title` (text) - Milestone title
  - `description` (text, nullable) - Detailed description
  - `milestone_type` (text) - 'academic', 'sports', 'arts', 'achievement', 'birthday', 'other'
  - `media_urls` (text[], nullable) - Photos/videos array
  - `achievement_date` (date) - When milestone occurred
  - `likes_count` (integer, default 0) - Total likes
  - `comments_count` (integer, default 0) - Total comments
  - `contributions_count` (integer, default 0) - Contributions received
  - `contributions_amount` (decimal, default 0) - Total amount raised
  - `is_public` (boolean, default true) - Visibility setting
  - `created_at` (timestamptz) - Post creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `contributions`
  - `id` (uuid, primary key) - Unique contribution identifier
  - `from_user_id` (uuid, references auth.users, nullable) - Donor user ID
  - `from_name` (text) - Donor display name
  - `to_child_id` (uuid, references children) - Recipient child
  - `to_family_id` (uuid, references families) - Recipient family
  - `milestone_id` (uuid, references milestones, nullable) - Associated milestone
  - `amount` (decimal) - Contribution amount
  - `message` (text, nullable) - Personal message
  - `is_recurring` (boolean, default false) - One-time or recurring
  - `frequency` (text, nullable) - 'monthly', 'yearly', 'birthday'
  - `payment_status` (text, default 'pending') - 'pending', 'completed', 'failed', 'refunded'
  - `stripe_payment_id` (text, nullable) - Stripe transaction reference
  - `thanked` (boolean, default false) - Thank you sent
  - `created_at` (timestamptz) - Contribution timestamp

  ### `achievements`
  - `id` (uuid, primary key) - Unique achievement identifier
  - `child_id` (uuid, references children) - Child who earned it
  - `achievement_type` (text) - 'savings_milestone', 'contribution_count', 'grade_achievement', 'consistency'
  - `title` (text) - Achievement title
  - `description` (text) - Achievement description
  - `badge_icon` (text) - Icon/emoji for badge
  - `threshold_value` (decimal, nullable) - Value needed to earn
  - `earned_at` (timestamptz) - When earned

  ### `likes`
  - `id` (uuid, primary key) - Unique like identifier
  - `user_id` (uuid, references auth.users) - User who liked
  - `milestone_id` (uuid, references milestones) - Milestone liked
  - `created_at` (timestamptz) - Like timestamp

  ### `comments`
  - `id` (uuid, primary key) - Unique comment identifier
  - `user_id` (uuid, references auth.users) - Comment author
  - `milestone_id` (uuid, references milestones) - Associated milestone
  - `content` (text) - Comment text
  - `created_at` (timestamptz) - Comment timestamp
  - `updated_at` (timestamptz) - Last edit timestamp

  ### `follows`
  - `id` (uuid, primary key) - Unique follow relationship identifier
  - `follower_id` (uuid, references auth.users) - User following
  - `following_family_id` (uuid, references families) - Family being followed
  - `created_at` (timestamptz) - Follow timestamp

  ## Security
  - Enable RLS on all tables
  - Families: Users can manage their own family, view public/friends families
  - Children: Family members can manage, others can view based on privacy
  - Milestones: Public viewable, only family can edit
  - Contributions: Donors can view their own, recipients see all theirs
  - Achievements: Public viewable
  - Likes/Comments: Users manage their own
  - Follows: Users manage their own follows

  ## Notes
  - All monetary values use decimal(10,2) for precision
  - Privacy settings cascade from families to children/milestones
  - Contributions track both monetary and social engagement
  - Gamification built into achievements and progress tracking
*/

-- Create families table
CREATE TABLE IF NOT EXISTS families (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  family_name text NOT NULL,
  avatar_url text,
  bio text,
  privacy_level text DEFAULT 'public' CHECK (privacy_level IN ('public', 'friends', 'private')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create children table
CREATE TABLE IF NOT EXISTS children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  first_name text NOT NULL,
  avatar_url text,
  birth_date date NOT NULL,
  grade_level text,
  interests text[],
  college_goal text,
  savings_goal decimal(10,2) DEFAULT 0,
  current_savings decimal(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create milestones table
CREATE TABLE IF NOT EXISTS milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid REFERENCES children(id) ON DELETE CASCADE NOT NULL,
  family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  milestone_type text DEFAULT 'achievement' CHECK (milestone_type IN ('academic', 'sports', 'arts', 'achievement', 'birthday', 'other')),
  media_urls text[],
  achievement_date date DEFAULT CURRENT_DATE,
  likes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  contributions_count integer DEFAULT 0,
  contributions_amount decimal(10,2) DEFAULT 0,
  is_public boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create contributions table
CREATE TABLE IF NOT EXISTS contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  from_name text NOT NULL,
  to_child_id uuid REFERENCES children(id) ON DELETE CASCADE NOT NULL,
  to_family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  milestone_id uuid REFERENCES milestones(id) ON DELETE SET NULL,
  amount decimal(10,2) NOT NULL CHECK (amount > 0),
  message text,
  is_recurring boolean DEFAULT false,
  frequency text CHECK (frequency IN ('monthly', 'yearly', 'birthday') OR frequency IS NULL),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  stripe_payment_id text,
  thanked boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid REFERENCES children(id) ON DELETE CASCADE NOT NULL,
  achievement_type text NOT NULL CHECK (achievement_type IN ('savings_milestone', 'contribution_count', 'grade_achievement', 'consistency')),
  title text NOT NULL,
  description text NOT NULL,
  badge_icon text DEFAULT '🏆',
  threshold_value decimal(10,2),
  earned_at timestamptz DEFAULT now()
);

-- Create likes table
CREATE TABLE IF NOT EXISTS likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  milestone_id uuid REFERENCES milestones(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, milestone_id)
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  milestone_id uuid REFERENCES milestones(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create follows table
CREATE TABLE IF NOT EXISTS follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  following_family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(follower_id, following_family_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_families_user_id ON families(user_id);
CREATE INDEX IF NOT EXISTS idx_children_family_id ON children(family_id);
CREATE INDEX IF NOT EXISTS idx_milestones_child_id ON milestones(child_id);
CREATE INDEX IF NOT EXISTS idx_milestones_family_id ON milestones(family_id);
CREATE INDEX IF NOT EXISTS idx_milestones_created_at ON milestones(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contributions_to_child_id ON contributions(to_child_id);
CREATE INDEX IF NOT EXISTS idx_contributions_from_user_id ON contributions(from_user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_child_id ON achievements(child_id);
CREATE INDEX IF NOT EXISTS idx_likes_milestone_id ON likes(milestone_id);
CREATE INDEX IF NOT EXISTS idx_comments_milestone_id ON comments(milestone_id);
CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following_family_id ON follows(following_family_id);

-- Enable Row Level Security
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Families policies
CREATE POLICY "Users can view public families"
  ON families FOR SELECT
  TO authenticated
  USING (privacy_level = 'public' OR user_id = auth.uid());

CREATE POLICY "Users can insert their own family"
  ON families FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own family"
  ON families FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own family"
  ON families FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Children policies
CREATE POLICY "Users can view children of accessible families"
  ON children FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = children.family_id
      AND (families.privacy_level = 'public' OR families.user_id = auth.uid())
    )
  );

CREATE POLICY "Family members can insert children"
  ON children FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = children.family_id
      AND families.user_id = auth.uid()
    )
  );

CREATE POLICY "Family members can update their children"
  ON children FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = children.family_id
      AND families.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = children.family_id
      AND families.user_id = auth.uid()
    )
  );

CREATE POLICY "Family members can delete their children"
  ON children FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = children.family_id
      AND families.user_id = auth.uid()
    )
  );

-- Milestones policies
CREATE POLICY "Users can view public milestones"
  ON milestones FOR SELECT
  TO authenticated
  USING (
    is_public = true OR
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = milestones.family_id
      AND families.user_id = auth.uid()
    )
  );

CREATE POLICY "Family members can insert milestones"
  ON milestones FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = milestones.family_id
      AND families.user_id = auth.uid()
    )
  );

CREATE POLICY "Family members can update their milestones"
  ON milestones FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = milestones.family_id
      AND families.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = milestones.family_id
      AND families.user_id = auth.uid()
    )
  );

CREATE POLICY "Family members can delete their milestones"
  ON milestones FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = milestones.family_id
      AND families.user_id = auth.uid()
    )
  );

-- Contributions policies
CREATE POLICY "Users can view their sent and received contributions"
  ON contributions FOR SELECT
  TO authenticated
  USING (
    from_user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = contributions.to_family_id
      AND families.user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can create contributions"
  ON contributions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Donors and recipients can update contributions"
  ON contributions FOR UPDATE
  TO authenticated
  USING (
    from_user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = contributions.to_family_id
      AND families.user_id = auth.uid()
    )
  )
  WITH CHECK (
    from_user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM families
      WHERE families.id = contributions.to_family_id
      AND families.user_id = auth.uid()
    )
  );

-- Achievements policies
CREATE POLICY "Users can view achievements of accessible children"
  ON achievements FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      JOIN families ON families.id = children.family_id
      WHERE children.id = achievements.child_id
      AND (families.privacy_level = 'public' OR families.user_id = auth.uid())
    )
  );

CREATE POLICY "Family members can insert achievements"
  ON achievements FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM children
      JOIN families ON families.id = children.family_id
      WHERE children.id = achievements.child_id
      AND families.user_id = auth.uid()
    )
  );

-- Likes policies
CREATE POLICY "Users can view likes on visible milestones"
  ON likes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM milestones
      WHERE milestones.id = likes.milestone_id
      AND milestones.is_public = true
    )
  );

CREATE POLICY "Users can insert their own likes"
  ON likes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own likes"
  ON likes FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Comments policies
CREATE POLICY "Users can view comments on visible milestones"
  ON comments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM milestones
      WHERE milestones.id = comments.milestone_id
      AND milestones.is_public = true
    )
  );

CREATE POLICY "Users can insert their own comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own comments"
  ON comments FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Follows policies
CREATE POLICY "Users can view their own follows"
  ON follows FOR SELECT
  TO authenticated
  USING (follower_id = auth.uid());

CREATE POLICY "Users can insert their own follows"
  ON follows FOR INSERT
  TO authenticated
  WITH CHECK (follower_id = auth.uid());

CREATE POLICY "Users can delete their own follows"
  ON follows FOR DELETE
  TO authenticated
  USING (follower_id = auth.uid());

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_families_updated_at BEFORE UPDATE ON families
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_children_updated_at BEFORE UPDATE ON children
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_milestones_updated_at BEFORE UPDATE ON milestones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();