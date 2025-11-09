/*
  # Add Florida Prepaid 529 Plan Features

  1. New Tables
    - `florida_prepaid_plans`
      - Tracks Florida Prepaid accounts (different from investment 529s)
      - Stores plan type, payment schedule, and lock-in status
      - Links to children and tracks monthly payment obligations
    
    - `payment_pools`
      - Enables crowdfunding for monthly prepaid payments
      - Tracks contributions from multiple family/friends
      - Manages pool goals and deadlines
    
    - `enrollment_campaigns`
      - Special campaigns during Feb 1 - Apr 30 enrollment window
      - Tracks campaign progress and contributors
      - Links to prepaid plan applications

  2. Updates
    - Extend plan_529_accounts with plan_subtype field
    - Add payment_frequency tracking
    - Support dual-track (prepaid + investment) setups

  3. Security
    - RLS policies for family-only access
    - Payment pool visibility controls
    - Campaign sharing settings

  4. Important Notes
    - Florida families can have BOTH prepaid and investment plans
    - Prepaid requires fixed monthly payments
    - Investment plans accept flexible contributions
    - TipTap routes parent payments to prepaid, social contributions to investment
*/

-- Add plan_subtype to existing 529 accounts table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'plan_529_accounts' AND column_name = 'plan_subtype'
  ) THEN
    ALTER TABLE plan_529_accounts 
    ADD COLUMN plan_subtype text DEFAULT 'investment' CHECK (plan_subtype IN ('investment', 'prepaid'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'plan_529_accounts' AND column_name = 'monthly_payment_required'
  ) THEN
    ALTER TABLE plan_529_accounts 
    ADD COLUMN monthly_payment_required decimal(10,2);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'plan_529_accounts' AND column_name = 'payment_due_date'
  ) THEN
    ALTER TABLE plan_529_accounts 
    ADD COLUMN payment_due_date integer CHECK (payment_due_date >= 1 AND payment_due_date <= 28);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'plan_529_accounts' AND column_name = 'enrollment_year'
  ) THEN
    ALTER TABLE plan_529_accounts 
    ADD COLUMN enrollment_year integer;
  END IF;
END $$;

-- Florida Prepaid Plans Table
CREATE TABLE IF NOT EXISTS florida_prepaid_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_529_account_id uuid REFERENCES plan_529_accounts(id) ON DELETE CASCADE,
  child_id uuid REFERENCES children(id) ON DELETE CASCADE,
  family_id uuid REFERENCES families(id) ON DELETE CASCADE,
  plan_type text NOT NULL CHECK (plan_type IN ('1_year_university', '2_year_college', '4_year_college', '4_year_university', '2_plus_2', '1_year_dormitory')),
  monthly_payment decimal(10,2) NOT NULL,
  total_contract_cost decimal(10,2) NOT NULL,
  locked_in_tuition_cost decimal(10,2),
  enrollment_date date,
  first_payment_date date,
  expected_usage_year integer,
  payment_status text DEFAULT 'current' CHECK (payment_status IN ('current', 'behind', 'paid_off', 'cancelled')),
  auto_payment_enabled boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE florida_prepaid_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their family prepaid plans"
  ON florida_prepaid_plans FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create prepaid plans for their family"
  ON florida_prepaid_plans FOR INSERT
  TO authenticated
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their family prepaid plans"
  ON florida_prepaid_plans FOR UPDATE
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

-- Payment Pools Table
CREATE TABLE IF NOT EXISTS payment_pools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prepaid_plan_id uuid REFERENCES florida_prepaid_plans(id) ON DELETE CASCADE,
  child_id uuid REFERENCES children(id) ON DELETE CASCADE,
  family_id uuid REFERENCES families(id) ON DELETE CASCADE,
  pool_type text DEFAULT 'monthly_payment' CHECK (pool_type IN ('monthly_payment', 'enrollment_lump_sum', 'catch_up_payment')),
  goal_amount decimal(10,2) NOT NULL,
  current_amount decimal(10,2) DEFAULT 0,
  deadline date NOT NULL,
  title text NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  visibility text DEFAULT 'friends' CHECK (visibility IN ('public', 'friends', 'private')),
  contributors_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE payment_pools ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view payment pools based on visibility"
  ON payment_pools FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
    OR visibility = 'public'
    OR (visibility = 'friends' AND family_id IN (
      SELECT following_family_id FROM follows WHERE follower_id = auth.uid()
    ))
  );

CREATE POLICY "Users can create payment pools for their family"
  ON payment_pools FOR INSERT
  TO authenticated
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their family payment pools"
  ON payment_pools FOR UPDATE
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

-- Pool Contributions Table
CREATE TABLE IF NOT EXISTS pool_contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pool_id uuid REFERENCES payment_pools(id) ON DELETE CASCADE,
  contribution_id uuid REFERENCES contributions(id) ON DELETE CASCADE,
  contributor_user_id uuid,
  contributor_name text NOT NULL,
  amount decimal(10,2) NOT NULL,
  message text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pool_contributions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view contributions to accessible pools"
  ON pool_contributions FOR SELECT
  TO authenticated
  USING (
    pool_id IN (
      SELECT id FROM payment_pools 
      WHERE family_id IN (
        SELECT id FROM families WHERE user_id = auth.uid()
      )
      OR visibility = 'public'
    )
  );

CREATE POLICY "Authenticated users can create pool contributions"
  ON pool_contributions FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Enrollment Campaigns Table
CREATE TABLE IF NOT EXISTS enrollment_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid REFERENCES children(id) ON DELETE CASCADE,
  family_id uuid REFERENCES families(id) ON DELETE CASCADE,
  campaign_type text DEFAULT 'prepaid_enrollment' CHECK (campaign_type IN ('prepaid_enrollment', 'investment_529', 'dual_track')),
  target_plan_type text,
  goal_amount decimal(10,2) NOT NULL,
  current_amount decimal(10,2) DEFAULT 0,
  enrollment_deadline date NOT NULL,
  title text NOT NULL,
  story text,
  media_urls text[],
  is_active boolean DEFAULT true,
  visibility text DEFAULT 'public' CHECK (visibility IN ('public', 'friends', 'private')),
  contributors_count integer DEFAULT 0,
  shares_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE enrollment_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view campaigns based on visibility"
  ON enrollment_campaigns FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
    OR visibility = 'public'
    OR (visibility = 'friends' AND family_id IN (
      SELECT following_family_id FROM follows WHERE follower_id = auth.uid()
    ))
  );

CREATE POLICY "Users can create campaigns for their family"
  ON enrollment_campaigns FOR INSERT
  TO authenticated
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their family campaigns"
  ON enrollment_campaigns FOR UPDATE
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_florida_prepaid_child ON florida_prepaid_plans(child_id);
CREATE INDEX IF NOT EXISTS idx_florida_prepaid_family ON florida_prepaid_plans(family_id);
CREATE INDEX IF NOT EXISTS idx_florida_prepaid_status ON florida_prepaid_plans(payment_status);
CREATE INDEX IF NOT EXISTS idx_payment_pools_family ON payment_pools(family_id);
CREATE INDEX IF NOT EXISTS idx_payment_pools_deadline ON payment_pools(deadline);
CREATE INDEX IF NOT EXISTS idx_payment_pools_active ON payment_pools(is_active);
CREATE INDEX IF NOT EXISTS idx_pool_contributions_pool ON pool_contributions(pool_id);
CREATE INDEX IF NOT EXISTS idx_enrollment_campaigns_family ON enrollment_campaigns(family_id);
CREATE INDEX IF NOT EXISTS idx_enrollment_campaigns_active ON enrollment_campaigns(is_active);
CREATE INDEX IF NOT EXISTS idx_enrollment_campaigns_deadline ON enrollment_campaigns(enrollment_deadline);
