import { writable, get } from 'svelte/store';
import type { Transaction, Category, FinancialTarget } from './types';

// Import data from JSON files
import defaultCategoriesData from './data/categories.json';
import defaultTransactionsData from './data/transactions.json';
import defaultFinancialTargetsData from './data/financialTargets.json';

// LocalStorage utilities
function createLocalStorageStore<T>(key: string, initialValue: T) {
  const { subscribe, set, update } = writable(initialValue);

  return {
    subscribe,
    set: (value: T) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
      }
      set(value);
    },
    update: (updater: (value: T) => T) => {
      update((currentValue) => {
        const newValue = updater(currentValue);
        if (typeof window !== 'undefined') {
          localStorage.setItem(key, JSON.stringify(newValue));
        }
        return newValue;
      });
    },
    init: () => {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(key);
        if (stored) {
          try {
            set(JSON.parse(stored));
          } catch (e) {
            console.error(`Error parsing stored data for ${key}:`, e);
          }
        }
      }
    }
  };
}

// Default categories
const defaultCategories: Category[] = defaultCategoriesData as Category[];

// Default sample transactions for each category
const defaultTransactions: Transaction[] = defaultTransactionsData as Transaction[];

// Default financial targets
const defaultFinancialTargets: FinancialTarget[] = defaultFinancialTargetsData as FinancialTarget[];

// Stores
export const transactions = createLocalStorageStore<Transaction[]>('finance_transactions', defaultTransactions);
export const categories = createLocalStorageStore<Category[]>('finance_categories', defaultCategories);
export const financialTargets = createLocalStorageStore<FinancialTarget[]>('finance_targets', defaultFinancialTargets);
export const editableMonthlyBalance = createLocalStorageStore<number>('editable_monthly_balance', 0);
export const initialMonthlyBalance = createLocalStorageStore<number>('initial_monthly_balance', 0);
export const currentMonth = createLocalStorageStore<string>('current_month', new Date().toISOString().slice(0, 7));

// Helper function to update monthly balance automatically
function updateMonthlyBalance() {
  // Get current transactions and calculate expense for current month
  const storedTransactions = typeof window !== 'undefined' ?
    JSON.parse(localStorage.getItem('finance_transactions') || '[]') : [];
  const storedCurrentMonth = typeof window !== 'undefined' ?
    JSON.parse(localStorage.getItem('current_month') || `"${new Date().toISOString().slice(0, 7)}"`) : new Date().toISOString().slice(0, 7);
  const storedInitialBalance = typeof window !== 'undefined' ?
    JSON.parse(localStorage.getItem('initial_monthly_balance') || '0') : 0;

  const currentMonthStr = new Date().toISOString().slice(0, 7);

  // If it's a new month (actual time is ahead of stored time), reset the balances
  // usage: we use simple string comparison because ISO format (YYYY-MM) is lexicographically sortable
  if (storedCurrentMonth < currentMonthStr) {
    const currentEditableBalance = typeof window !== 'undefined' ?
      JSON.parse(localStorage.getItem('editable_monthly_balance') || '0') : 0;

    initialMonthlyBalance.set(currentEditableBalance);
    currentMonth.set(currentMonthStr);
  }
  // Note: If storedCurrentMonth > currentMonthStr (future), we keep it! This supports "Next Month" planning.

  // 1. Calculate Earnings (Pemasukan Real) - Income that is NOT Savings (Cat 11)
  const monthlyEarnings = storedTransactions
    .filter((t: Transaction) =>
      t.date.startsWith(currentMonthStr) &&
      t.type === 'income' &&
      t.category !== '11')
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

  // 2. Calculate Expenses (Pengeluaran)
  const monthlyExpenses = storedTransactions
    .filter((t: Transaction) => t.date.startsWith(currentMonthStr) && t.type === 'expense')
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

  // 3. Calculate Savings Allocations (Tabungan) - Income to Category 11
  // These are treated as outflows from the "Cash Balance" perspective because they are moved to savings
  const monthlySavingsAllocations = storedTransactions
    .filter((t: Transaction) =>
      t.date.startsWith(currentMonthStr) &&
      t.type === 'income' &&
      t.category === '11')
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

  // 4. Calculate Remaining Spendable Balance
  // Balance = Initial + Earnings - Expenses - Savings Allocated
  const remainingBalance = storedInitialBalance + monthlyEarnings - monthlyExpenses - monthlySavingsAllocations;

  // Update the editable balance with the calculated value
  editableMonthlyBalance.set(remainingBalance);
}

// Export the updateMonthlyBalance function so it can be called from other modules
export { updateMonthlyBalance };

// Utility functions for transactions
export const transactionUtils = {
  add: (transaction: Omit<Transaction, 'id'>) => {
    // If this is an income transaction in the "Tabungan" category, automatically set amount to remaining balance
    let newTransaction = { ...transaction } as Transaction;

    if (newTransaction.type === 'income' && newTransaction.category === '11') {
      // Calculate the remaining balance (initial balance - expenses)
      const currentMonthStr = new Date().toISOString().slice(0, 7);
      const storedTransactions = get(transactions);
      const storedInitialBalance = get(initialMonthlyBalance);

      const totalExpenses = storedTransactions
        .filter((t: Transaction) => t.date.startsWith(currentMonthStr) && t.type === 'expense')
        .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

      // Calculate remaining balance: initial balance - expenses
      const remainingBalance = storedInitialBalance - totalExpenses;

      // Set the transaction amount to the remaining balance
      newTransaction.amount = Math.max(0, remainingBalance);
    }

    // Assign ID
    newTransaction.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);

    transactions.update(current => [...current, newTransaction]);

    // Update monthly balance if it's an expense or income in current month
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    if (newTransaction.date.startsWith(currentMonthStr)) {
      updateMonthlyBalance();

      // If it's an income transaction in the "Tabungan" category, set the editable balance to match
      if (newTransaction.type === 'income' && newTransaction.category === '11') {
        // Set the editable monthly balance to exactly match this income amount
        editableMonthlyBalance.set(newTransaction.amount);
      }
    }

    return newTransaction;
  },

  update: (id: string, updates: Partial<Transaction>) => {
    // Get the original transaction before updating
    let originalTransaction = null;
    transactions.update(current => {
      originalTransaction = current.find(t => t.id === id);
      return current.map(t => t.id === id ? { ...t, ...updates } : t);
    });

    // If this is updating an income transaction in the "Tabungan" category, automatically set amount to remaining balance
    if (originalTransaction &&
      originalTransaction.type === 'income' &&
      originalTransaction.category === '11' &&
      updates.amount !== undefined) {

      // Calculate the remaining balance (initial balance - expenses)
      const currentMonthStr = new Date().toISOString().slice(0, 7);
      const storedTransactions = get(transactions);
      const storedInitialBalance = get(initialMonthlyBalance);

      const totalExpenses = storedTransactions
        .filter((t: Transaction) => t.date.startsWith(currentMonthStr) && t.type === 'expense')
        .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

      // Calculate remaining balance: initial balance - expenses
      const remainingBalance = storedInitialBalance - totalExpenses;

      // Update the amount to the remaining balance
      updates.amount = Math.max(0, remainingBalance);

      // Apply the updated amount
      transactions.update(current =>
        current.map(t => t.id === id ? { ...t, ...updates } : t)
      );
    }

    // Update monthly balance if transaction affects current month
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    updateMonthlyBalance();

    // If it's an income transaction in the "Tabungan" category, set the editable monthly balance
    if (originalTransaction && originalTransaction.date.startsWith(currentMonthStr)) {
      if (originalTransaction.type === 'income' && originalTransaction.category === '11') {
        const updatedTransaction = { ...originalTransaction, ...updates };
        // Set the editable monthly balance to exactly match this income amount
        editableMonthlyBalance.set(updatedTransaction.amount);
      }
    }
  },

  delete: (id: string) => {
    // Get the transaction being deleted
    let deletedTransaction = null;
    transactions.update(current => {
      deletedTransaction = current.find(t => t.id === id);
      return current.filter(t => t.id !== id);
    });

    // Update monthly balance after deletion
    updateMonthlyBalance();

    // If it's an income transaction in the "Tabungan" category, check if there are any remaining
    if (deletedTransaction && deletedTransaction.type === 'income' && deletedTransaction.category === '11') {
      const currentMonthStr = new Date().toISOString().slice(0, 7);
      if (deletedTransaction.date.startsWith(currentMonthStr)) {
        // Check if there are any remaining "Tabungan" transactions
        const remainingTransactions = get(transactions).filter(
          t => t.date.startsWith(currentMonthStr) &&
            t.type === 'income' &&
            t.category === '11' &&
            !t.notes?.includes('Sisa uang bulan ini dialokasikan ke tabungan')
        );

        // Only reset to 0 if there are no remaining manual "Tabungan" transactions
        if (remainingTransactions.length === 0) {
          editableMonthlyBalance.set(0);
        }
      }
    }
  },

  getById: (id: string, currentTransactions: Transaction[]) => {
    return currentTransactions.find(t => t.id === id);
  },

  filterByDateRange: (start: string, end: string, currentTransactions: Transaction[]) => {
    return currentTransactions.filter(t => t.date >= start && t.date <= end);
  },

  filterByType: (type: 'income' | 'expense', currentTransactions: Transaction[]) => {
    return currentTransactions.filter(t => t.type === type);
  },

  filterByCategory: (categoryId: string, currentTransactions: Transaction[]) => {
    return currentTransactions.filter(t => t.category === categoryId);
  },

  resetAllAmounts: () => {
    transactions.update(current =>
      current.map(t => ({ ...t, amount: 0 }))
    );
  },

  // Function to automatically allocate remaining balance to savings
  allocateRemainingToSavings: () => {
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    const remainingBalance = typeof window !== 'undefined' ?
      JSON.parse(localStorage.getItem('editable_monthly_balance') || '0') : 0;

    // Only allocate if there's a positive balance
    if (remainingBalance > 0) {
      // Create a savings transaction for the remaining balance
      const savingsTransaction: Transaction = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        type: 'income',
        amount: remainingBalance,
        category: '11', // Tabungan
        date: new Date().toISOString().slice(0, 10),
        notes: 'Sisa uang bulan ini dialokasikan ke tabungan',
        description: 'Alokasi Sisa Saldo'
      };

      // Add the transaction
      transactions.update(current => [...current, savingsTransaction]);

      // Note: editableMonthlyBalance will be updated automatically by the add function
      // since we're adding an income transaction in the Tabungan category

      return savingsTransaction;
    }

    return null;
  }
};

// Utility functions for categories
export const categoryUtils = {
  add: (category: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...category,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
    };
    categories.update(current => [...current, newCategory]);
    return newCategory;
  },

  update: (id: string, updates: Partial<Category>) => {
    categories.update(current =>
      current.map(c => c.id === id ? { ...c, ...updates } : c)
    );
  },

  delete: (id: string) => {
    categories.update(current => current.filter(c => c.id !== id));
  },

  getById: (id: string, currentCategories: Category[]) => {
    return currentCategories.find(c => c.id === id);
  },

  getByType: (type: 'income' | 'expense' | 'both', currentCategories: Category[]) => {
    return currentCategories.filter(c => c.type === type || c.type === 'both');
  }
};

// Utility functions for financial targets
export const targetUtils = {
  add: (target: Omit<FinancialTarget, 'id'>) => {
    const newTarget: FinancialTarget = {
      ...target,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
    };
    financialTargets.update(current => [...current, newTarget]);
    return newTarget;
  },

  update: (id: string, updates: Partial<FinancialTarget>) => {
    financialTargets.update(current =>
      current.map(t => t.id === id ? { ...t, ...updates } : t)
    );
  },

  delete: (id: string) => {
    financialTargets.update(current => current.filter(t => t.id !== id));
  },

  getActive: (currentTargets: FinancialTarget[]) => {
    return currentTargets.filter(t => t.active);
  }
};

// Function to reset all balances to zero
export function resetAllBalances() {
  // Reset all transaction amounts to zero
  transactions.update(current =>
    current.map(t => ({ ...t, amount: 0 }))
  );

  // Reset all balance-related stores to zero
  editableMonthlyBalance.set(0);
  initialMonthlyBalance.set(0);
  currentMonth.set(new Date().toISOString().slice(0, 7));
}