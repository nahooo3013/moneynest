// Test data for verifying the monthly savings summary functionality
export const testTransactions = [
  {
    id: '1',
    type: 'income',
    amount: 500000,
    category: '11', // Tabungan category
    date: '2024-01-15',
    notes: 'Tabungan minggu pertama'
  },
  {
    id: '2',
    type: 'income',
    amount: 300000,
    category: '11', // Tabungan category
    date: '2024-01-22',
    notes: 'Tabungan minggu kedua'
  },
  {
    id: '3',
    type: 'income',
    amount: 750000,
    category: '11', // Tabungan category
    date: '2024-02-05',
    notes: 'Tabungan awal Februari'
  },
  {
    id: '4',
    type: 'income',
    amount: 250000,
    category: '11', // Tabungan category
    date: '2024-02-18',
    notes: 'Tabungan akhir Februari'
  }
];

export const testCategories = [
  { id: '11', name: 'Tabungan', color: '#16a34a', type: 'both' }
];

export const testTargets = [
  {
    id: 'target_1',
    type: 'savings',
    amount: 1000000,
    period: 'monthly',
    active: true
  }
];