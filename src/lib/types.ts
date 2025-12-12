// Type definitions for the finance app

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description?: string;
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  type: 'income' | 'expense' | 'both';
}

export interface FinancialTarget {
  id: string;
  type: 'savings' | 'expense_limit';
  category?: string;
  amount: number;
  period: 'monthly' | 'yearly';
  active: boolean;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  expensesByCategory: Record<string, number>;
  incomeByCategory: Record<string, number>;
}