import type { Transaction, Category, FinancialSummary } from './types';

// Calculate financial summary from transactions
export function calculateFinancialSummary(
  transactions: Transaction[], 
  categories: Category[]
): FinancialSummary {
  const summary: FinancialSummary = {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    expensesByCategory: {},
    incomeByCategory: {}
  };

  // Calculate totals and group by category
  transactions.forEach(transaction => {
    const category = categories.find(c => c.id === transaction.category);
    const categoryName = category?.name || 'Unknown';

    if (transaction.type === 'income') {
      summary.totalIncome += transaction.amount;
      summary.incomeByCategory[categoryName] = 
        (summary.incomeByCategory[categoryName] || 0) + transaction.amount;
    } else {
      summary.totalExpense += transaction.amount;
      summary.expensesByCategory[categoryName] = 
        (summary.expensesByCategory[categoryName] || 0) + transaction.amount;
    }
  });

  summary.balance = summary.totalIncome - summary.totalExpense;
  return summary;
}

// Format currency to Indonesian Rupiah
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// Format date to Indonesian locale
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Get current month's transactions
export function getCurrentMonthTransactions(transactions: Transaction[]): Transaction[] {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  return transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    return transactionDate.getMonth() === currentMonth && 
           transactionDate.getFullYear() === currentYear;
  });
}

// Check if expense limit is exceeded
export function checkExpenseLimit(
  transactions: Transaction[], 
  categoryId: string, 
  limit: number,
  period: 'monthly' | 'yearly' = 'monthly'
): { exceeded: boolean; current: number; percentage: number } {
  const now = new Date();
  let filteredTransactions: Transaction[];

  if (period === 'monthly') {
    filteredTransactions = getCurrentMonthTransactions(transactions);
  } else {
    const currentYear = now.getFullYear();
    filteredTransactions = transactions.filter(t => 
      new Date(t.date).getFullYear() === currentYear
    );
  }

  const current = filteredTransactions
    .filter(t => t.type === 'expense' && t.category === categoryId)
    .reduce((sum, t) => sum + t.amount, 0);

  const percentage = (current / limit) * 100;
  const exceeded = current > limit;

  return { exceeded, current, percentage };
}

// Generate random color for categories
export function generateRandomColor(): string {
  const colors = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
    '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
    '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
    '#ec4899', '#f43f5e'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Validate transaction data
export function validateTransaction(transaction: Partial<Transaction>): string[] {
  const errors: string[] = [];

  if (!transaction.type) {
    errors.push('Tipe transaksi harus dipilih');
  }

  if (!transaction.amount || transaction.amount <= 0) {
    errors.push('Jumlah harus lebih dari 0');
  }

  if (!transaction.category) {
    errors.push('Kategori harus dipilih');
  }

  if (!transaction.date) {
    errors.push('Tanggal harus diisi');
  }

  if (!transaction.description || transaction.description.trim() === '') {
    errors.push('Deskripsi harus diisi');
  }

  return errors;
}

// Export data to JSON
export function exportToJSON(data: any, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}