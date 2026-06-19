export type WalletType = 'cash' | 'upi' | 'bank' | 'credit' | 'custom';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind class background
  emoji: string;
  isCustom: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  walletId: string;
  note: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  isMajor: boolean; // separate from daily spending
  isRecurring: boolean;
  billPhoto?: string; // base64 or object URL
}

export interface Friend {
  id: string;
  name: string;
  phone?: string;
  avatarUrl?: string;
  outstandingBalance: number; // Positive: they owe you (You Give), Negative: you owe them (You Get)
}

export interface KhataTransaction {
  id: string;
  friendId: string;
  amount: number;
  type: 'lent' | 'borrowed';
  date: string;
  note: string;
  screenshot?: string; // base64
  settled: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string; // YYYY-MM-DD
  category: string; // e.g., 'Goa Trip', 'New Laptop'
}

export interface Budget {
  id: string;
  limit: number;
  type: 'overall' | 'category' | 'wallet';
  categoryId?: string;
  walletId?: string;
  period: 'monthly' | 'weekly';
}

export interface RecurringTransaction {
  id: string;
  title: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  type: 'income' | 'expense' | 'majorExpense';
  categoryId: string;
  walletId: string;
  nextRunDate: string; // YYYY-MM-DD
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isGuest: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  currency: 'INR' | 'USD' | 'EUR';
  language: 'en' | 'hi';
  pinLock: string; // empty if disabled
  notifications: {
    dailyReminder: boolean;
    weeklySummary: boolean;
    monthlySummary: boolean;
    budgetWarning: boolean;
    friendPaymentReminder: boolean;
    recurringPaymentReminder: boolean;
    savingsGoalReminder: boolean;
  };
}

export interface AIInsight {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success';
  date: string;
}
