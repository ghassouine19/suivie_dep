export interface Category {
  id: string
  user_id: string
  name: string
  color: string
  icon: string
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  amount: number
  type: 'expense' | 'income'
  category_id: string | null
  date: string
  note: string | null
  payee: string | null
  created_at: string
  categories?: Category
}

export interface Budget {
  id: string
  user_id: string
  category_id: string | null
  month: string
  amount: number
  created_at: string
  categories?: Category
}

export interface IncomeConfig {
  id: string
  user_id: string
  month: string
  salary: number
  other_income: number
  created_at: string
}

export interface RecurringTransaction {
  id: string
  user_id: string
  title: string
  amount: number
  type: 'expense' | 'income'
  category_id: string | null
  frequency: 'weekly' | 'monthly' | 'yearly'
  next_date: string
  is_active: boolean
  created_at: string
  categories?: Category
}

export interface SavingsGoal {
  id: string
  user_id: string
  name: string
  target_amount: number
  current_amount: number
  deadline: string | null
  icon: string
  color: string
  created_at: string
}

export const DEFAULT_CATEGORIES = [
  { name: 'Nourriture', color: '#f59e0b', icon: '🍔' },
  { name: 'Transport', color: '#3b82f6', icon: '🚗' },
  { name: 'Loyer', color: '#8b5cf6', icon: '🏠' },
  { name: 'Scolarité', color: '#10b981', icon: '📚' },
  { name: 'Crédit', color: '#ef4444', icon: '💳' },
  { name: 'Recharge', color: '#f97316', icon: '📱' },
  { name: 'Café', color: '#92400e', icon: '☕' },
  { name: 'Santé', color: '#06b6d4', icon: '💊' },
  { name: 'Vêtements', color: '#ec4899', icon: '👕' },
  { name: 'Loisirs', color: '#a3e635', icon: '🎮' },
  { name: 'Factures', color: '#6366f1', icon: '🧾' },
  { name: 'Épargne', color: '#14b8a6', icon: '💰' },
  { name: 'Salaire', color: '#22c55e', icon: '💵' },
  { name: 'Autres', color: '#9ca3af', icon: '📦' },
]

