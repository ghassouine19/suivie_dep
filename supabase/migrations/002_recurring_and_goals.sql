-- ============================================================
-- Migration 002: Recurring Transactions + Savings Goals
-- Run this in your Supabase SQL Editor:
--   https://supabase.com/dashboard → SQL Editor → New query
-- ============================================================

-- ─────────────────────────────────────────────
-- 1. recurring_transactions
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS recurring_transactions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title         text NOT NULL,
  amount        decimal(10,2) NOT NULL CHECK (amount > 0),
  type          text NOT NULL CHECK (type IN ('expense', 'income')),
  category_id   uuid REFERENCES categories(id) ON DELETE SET NULL,
  frequency     text NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'yearly')),
  next_date     date NOT NULL,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE recurring_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own recurring"
  ON recurring_transactions FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- 2. savings_goals
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS savings_goals (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name            text NOT NULL,
  target_amount   decimal(10,2) NOT NULL CHECK (target_amount > 0),
  current_amount  decimal(10,2) NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
  deadline        date,
  icon            text NOT NULL DEFAULT '🎯',
  color           text NOT NULL DEFAULT '#059669',
  created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own goals"
  ON savings_goals FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
