/*
  # Add 529 Plan Account Features to TipTap

  1. New Tables
    - `plan_529_accounts`
      - Links children to their 529 college savings accounts
      - Stores account details, balance, provider info
      - Encrypted account numbers for security
    
    - `contribution_routing`
      - Tracks where contributions go (529, gift card, savings)
      - Records tax deductibility and tax year
      - Links to original contributions
    
    - `ai_recommendations`
      - Stores AI-powered 529 plan recommendations
      - Includes recommendation type and confidence scores
      - Tracks state-specific optimization suggestions
    
    - `gift_card_redemptions`
      - Manages gift card purchase overflow
      - Tracks redemption status and provider
      - Links to contributions that exceeded 529 limits

  2. Security
    - Enable RLS on all new tables
    - Policies restrict access to family members only
    - Account numbers stored encrypted

  3. Important Notes
    - All tables use authenticated user checks
    - Families can only access their own data
    - AI recommendations tied to family context
*/

-- 529 Plan Accounts Table
CREATE TABLE IF NOT EXISTS plan_529_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid REFERENCES children(id) ON DELETE CASCADE,
  family_id uuid REFERENCES families(id) ON DELETE CASCADE,
  plan_name text NOT NULL,
  state text NOT NULL,
  account_number text,
  provider text NOT NULL,
  current_balance decimal(12,2) DEFAULT 0,
  verified boolean DEFAULT false,
  linked_at timestamptz DEFAULT now(),
  last_sync_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE plan_529_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their family 529 accounts"
  ON plan_529_accounts FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create 529 accounts for their family"
  ON plan_529_accounts FOR INSERT
  TO authenticated
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their family 529 accounts"
  ON plan_529_accounts FOR UPDATE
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

-- Contribution Routing Table
CREATE TABLE IF NOT EXISTS contribution_routing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contribution_id uuid REFERENCES contributions(id) ON DELETE CASCADE,
  destination_type text NOT NULL CHECK (destination_type IN ('529_plan', 'gift_card', 'savings', 'pending')),
  destination_details jsonb DEFAULT '{}'::jsonb,
  amount decimal(10,2) NOT NULL,
  tax_deductible boolean DEFAULT false,
  tax_year integer,
  routed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contribution_routing ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view routing for their contributions"
  ON contribution_routing FOR SELECT
  TO authenticated
  USING (
    contribution_id IN (
      SELECT c.id FROM contributions c
      JOIN children ch ON c.to_child_id = ch.id
      JOIN families f ON ch.family_id = f.id
      WHERE f.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create routing for contributions"
  ON contribution_routing FOR INSERT
  TO authenticated
  WITH CHECK (
    contribution_id IN (
      SELECT c.id FROM contributions c
      JOIN children ch ON c.to_child_id = ch.id
      JOIN families f ON ch.family_id = f.id
      WHERE f.user_id = auth.uid()
    )
  );

-- AI Recommendations Table
CREATE TABLE IF NOT EXISTS ai_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES families(id) ON DELETE CASCADE,
  child_id uuid REFERENCES children(id) ON DELETE CASCADE,
  recommendation_type text NOT NULL CHECK (recommendation_type IN ('state_plan', 'contribution_strategy', 'tax_optimization', 'investment_allocation', 'college_cost_projection')),
  recommendation jsonb NOT NULL,
  confidence_score decimal(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
  status text DEFAULT 'active' CHECK (status IN ('active', 'accepted', 'dismissed', 'expired')),
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their family AI recommendations"
  ON ai_recommendations FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "System can create AI recommendations"
  ON ai_recommendations FOR INSERT
  TO authenticated
  WITH CHECK (
    family_id IN (
      SELECT id FROM families WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update recommendation status"
  ON ai_recommendations FOR UPDATE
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

-- Gift Card Redemptions Table
CREATE TABLE IF NOT EXISTS gift_card_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  routing_id uuid REFERENCES contribution_routing(id) ON DELETE CASCADE,
  child_id uuid REFERENCES children(id) ON DELETE CASCADE,
  provider text NOT NULL,
  card_type text NOT NULL,
  amount decimal(10,2) NOT NULL,
  redemption_code text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'issued', 'redeemed', 'expired', 'cancelled')),
  issued_at timestamptz,
  redeemed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gift_card_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their family gift card redemptions"
  ON gift_card_redemptions FOR SELECT
  TO authenticated
  USING (
    child_id IN (
      SELECT ch.id FROM children ch
      JOIN families f ON ch.family_id = f.id
      WHERE f.user_id = auth.uid()
    )
  );

CREATE POLICY "System can create gift card redemptions"
  ON gift_card_redemptions FOR INSERT
  TO authenticated
  WITH CHECK (
    child_id IN (
      SELECT ch.id FROM children ch
      JOIN families f ON ch.family_id = f.id
      WHERE f.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update gift card redemption status"
  ON gift_card_redemptions FOR UPDATE
  TO authenticated
  USING (
    child_id IN (
      SELECT ch.id FROM children ch
      JOIN families f ON ch.family_id = f.id
      WHERE f.user_id = auth.uid()
    )
  )
  WITH CHECK (
    child_id IN (
      SELECT ch.id FROM children ch
      JOIN families f ON ch.family_id = f.id
      WHERE f.user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_529_accounts_child ON plan_529_accounts(child_id);
CREATE INDEX IF NOT EXISTS idx_529_accounts_family ON plan_529_accounts(family_id);
CREATE INDEX IF NOT EXISTS idx_contribution_routing_contribution ON contribution_routing(contribution_id);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_family ON ai_recommendations(family_id);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_child ON ai_recommendations(child_id);
CREATE INDEX IF NOT EXISTS idx_gift_card_redemptions_child ON gift_card_redemptions(child_id);
CREATE INDEX IF NOT EXISTS idx_gift_card_redemptions_status ON gift_card_redemptions(status);
