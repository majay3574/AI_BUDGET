export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  currency: string;
  timezone: string;
  created_at: string;
  household_id?: string;
}

export interface Household {
  id: string;
  name: string;
  created_by: string;
  members: User[];
  shared_budgets: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  subcategory?: string;
  description: string;
  date: string;
  is_recurring: boolean;
  recurring_frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  recurring_end_date?: string;
  receipt_url?: string;
  tags: string[];
  location?: string;
  payment_method?: string;
  aiCategorized?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  household_id?: string;
  category: BudgetCategory;
  subcategory?: string;
  allocated: number;
  spent: number;
  period: 'weekly' | 'monthly' | 'yearly';
  start_date: string;
  end_date: string;
  alert_threshold: number; // percentage (e.g., 80 for 80%)
  is_shared: boolean;
  created_at: string;
  updated_at: string;
}

export interface FinancialGoal {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
  category: 'emergency_fund' | 'vacation' | 'house' | 'car' | 'education' | 'retirement' | 'other';
  priority: 'high' | 'medium' | 'low';
  is_active: boolean;
  linked_account_id?: string;
  created_at: string;
  updated_at: string;
}

export interface BillReminder {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  due_date: string;
  frequency: 'once' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  category: string;
  is_paid: boolean;
  auto_pay: boolean;
  reminder_days: number; // days before due date to remind
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'investment' | 'cash';
  balance: number;
  currency: string;
  bank_name?: string;
  account_number_last4?: string;
  is_linked: boolean;
  sync_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'budget_alert' | 'bill_reminder' | 'goal_milestone' | 'spending_alert';
  title: string;
  message: string;
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

export type BudgetCategory = 
  | 'Housing' 
  | 'Food' 
  | 'Transportation' 
  | 'Healthcare' 
  | 'Entertainment' 
  | 'Shopping' 
  | 'Bills' 
  | 'Savings' 
  | 'Education' 
  | 'Other';

export interface AIRecommendation {
  category: string;
  suggestion: string;
  priority: 'high' | 'medium' | 'low';
  potentialSavings?: number;
  actionable_steps?: string[];
}

export interface BudgetAnalysis {
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  savingsRate: number;
  categoryBreakdown: Record<string, number>;
  monthlyTrend: Array<{ month: string; income: number; expenses: number; savings: number }>;
  budgetHealth: {
    overBudgetCategories: string[];
    underBudgetCategories: string[];
    totalBudgetUtilization: number;
  };
}

export interface UserSettings {
  currency: string;
  timezone: string;
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    budget_alerts: boolean;
    bill_reminders: boolean;
    goal_updates: boolean;
  };
  privacy: {
    data_sharing: boolean;
    analytics: boolean;
  };
}

export interface RecurringTransaction {
  id: string;
  user_id: string;
  template_transaction: Omit<Transaction, 'id' | 'date' | 'created_at' | 'updated_at'>;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  next_occurrence: string;
  end_date?: string;
  is_active: boolean;
  created_at: string;
}