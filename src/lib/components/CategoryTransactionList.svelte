<script lang="ts">
  // @ts-nocheck
  import { createEventDispatcher } from 'svelte';
  import { editableMonthlyBalance } from '$lib/stores';

  export let transactions = [];
  export let categoryName = '';
  export let categoryId = '';

  const dispatch = createEventDispatcher();
  
  // State for inline editing
  let editingTransactionId = null;
  let editingAmount = 0;
  let editingType = 'expense';
  let editingDescription = '';
  let editingDate = '';

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function handleEdit(transactionId) {
    const transaction = transactions.find(t => t.id === transactionId);
    if (transaction) {
      editingTransactionId = transactionId;
      editingAmount = transaction.amount;
      editingType = transaction.type;
      editingDescription = transaction.description || '';
      editingDate = transaction.date;
    }
  }

  function handleSaveEdit() {
    if (editingAmount <= 0) {
      alert('Jumlah harus lebih dari 0');
      return;
    }
    
    if (!editingDate) {
      alert('Tanggal harus diisi');
      return;
    }
    
    // Get the original transaction before updating
    const originalTransaction = transactions.find(t => t.id === editingTransactionId);
    
    dispatch('edit', {
      id: editingTransactionId,
      amount: editingAmount,
      type: editingType,
      description: editingDescription.trim() || undefined,
      date: editingDate
    });
    
    // If this is a savings transaction (Tabungan category), update the editable monthly balance
    if (categoryId === '11' && originalTransaction) {
      const currentMonthStr = new Date().toISOString().slice(0, 7);
      if (originalTransaction.date.startsWith(currentMonthStr)) {
        // Calculate the difference
        const difference = editingAmount - originalTransaction.amount;
        
        // If the transaction type changed, adjust accordingly
        let adjustment = difference;
        if (originalTransaction.type !== editingType) {
          // If type changed from income to expense, subtract twice the amount
          if (originalTransaction.type === 'income' && editingType === 'expense') {
            adjustment = -originalTransaction.amount - editingAmount;
          }
          // If type changed from expense to income, add twice the amount
          else if (originalTransaction.type === 'expense' && editingType === 'income') {
            adjustment = editingAmount + originalTransaction.amount;
          }
        }
        
        editableMonthlyBalance.update(current => current + adjustment);
      }
    }
    
    // Reset editing state
    editingTransactionId = null;
    editingAmount = 0;
    editingType = 'expense';
    editingDescription = '';
    editingDate = '';
  }

  function handleCancelEdit() {
    editingTransactionId = null;
    editingAmount = 0;
    editingType = 'expense';
    editingDescription = '';
    editingDate = '';
  }

  function handleKeydown(event) {
    if (event.key === 'Enter') {
      handleSaveEdit();
    } else if (event.key === 'Escape') {
      handleCancelEdit();
    }
  }

  function handleDelete(transactionId) {
    const transaction = transactions.find(t => t.id === transactionId);
    if (confirm(`Apakah Anda yakin ingin menghapus transaksi "${transaction?.description}"?\n\nTransaksi yang dihapus tidak dapat dikembalikan.`)) {
      dispatch('delete', transactionId);
      
      // If this is a savings transaction (Tabungan category), update the editable monthly balance
      if (categoryId === '11' && transaction) {
        const currentMonthStr = new Date().toISOString().slice(0, 7);
        if (transaction.date.startsWith(currentMonthStr) && transaction.type === 'income') {
          editableMonthlyBalance.update(current => current - transaction.amount);
        }
      }
    }
  }
</script>

<div class="space-y-3">
  {#if transactions.length === 0}
    <div class="text-center py-6">
      <div class="text-4xl mb-2">📊</div>
      <p class="text-slate-400">Belum ada transaksi untuk kategori "{categoryName}"</p>
      <p class="text-sm text-slate-500 mt-1">Tambahkan transaksi pertama Anda</p>
    </div>
  {:else}
    <div class="space-y-2">
      {#each transactions as transaction (transaction.id)}
        {@const displayType = editingTransactionId === transaction.id ? editingType : transaction.type}
        <div class="flex items-center justify-between p-3 {displayType === 'income' ? 'bg-green-900/20 border-green-800/30' : 'bg-red-900/20 border-red-800/30'} border rounded-lg transition-colors duration-200">
          <div class="flex-1">
            <div class="flex items-center space-x-2">
              <span class="text-lg">
                {displayType === 'income' ? '📈' : '📉'}
              </span>
              <div>
                <div class="font-medium text-white">{transaction.description || 'Tanpa deskripsi'}</div>
                <div class="text-sm text-slate-400">
                  {formatDate(transaction.date)}
                  {#if transaction.notes}
                    • {transaction.notes}
                  {/if}
                </div>
              </div>
            </div>
          </div>
          
          <div class="text-right">
            {#if editingTransactionId === transaction.id}
              <!-- Editing Mode -->
              <div class="space-y-3">
                <!-- Description Input -->
                <div class="flex items-center space-x-2">
                  <label class="text-xs font-medium text-slate-400">Nama:</label>
                  <input
                    type="text"
                    bind:value={editingDescription}
                    on:keydown={handleKeydown}
                    class="px-2 py-1 text-sm border border-slate-600 bg-slate-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-40"
                    placeholder="Nama transaksi (opsional)"
                  />
                </div>
                
                <!-- Date Input -->
                <div class="flex items-center space-x-2">
                  <label class="text-xs font-medium text-slate-400">Tanggal:</label>
                  <input
                    type="date"
                    bind:value={editingDate}
                    on:keydown={handleKeydown}
                    class="px-2 py-1 text-sm border border-slate-600 bg-slate-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-40"
                    required
                  />
                </div>
                
                <!-- Transaction Type Selector -->
                <div class="flex items-center space-x-2">
                  <label class="text-xs font-medium text-slate-400">Tipe:</label>
                  <select
                    bind:value={editingType}
                    class="px-2 py-1 text-sm border border-slate-600 bg-slate-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="income">📈 Pemasukan</option>
                    <option value="expense">📉 Pengeluaran</option>
                  </select>
                </div>
                
                <!-- Amount Input -->
                <div class="flex items-center space-x-2">
                  <span class="text-sm font-medium {editingType === 'income' ? 'text-green-400' : 'text-red-400'}">
                    {editingType === 'income' ? '+' : '-'}
                  </span>
                  <input
                    type="number"
                    bind:value={editingAmount}
                    on:keydown={handleKeydown}
                    class="w-28 px-2 py-1 text-sm border border-slate-600 bg-slate-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="1"
                    step="1000"
                    placeholder="Jumlah"
                  />
                </div>
                
                <!-- Action Buttons -->
                <div class="flex space-x-1">
                  <button
                    on:click={handleSaveEdit}
                    class="text-green-400 hover:text-green-200 text-xs font-medium px-2 py-1 bg-green-900/40 hover:bg-green-800/60 rounded transition-colors"
                    title="Simpan perubahan (Enter)"
                  >
                    ✓ Simpan
                  </button>
                  <button
                    on:click={handleCancelEdit}
                    class="text-slate-400 hover:text-white text-xs font-medium px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded transition-colors"
                    title="Batal edit (Escape)"
                  >
                    ✕ Batal
                  </button>
                </div>
              </div>
            {:else}
              <!-- Display Mode -->
              <div class="font-medium {transaction.type === 'income' ? 'text-green-400' : 'text-red-400'}">
                {transaction.type === 'income' ? '+' : '-'}{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(transaction.amount)}
              </div>
              <div class="flex space-x-1 mt-1">
                <button
                  on:click={() => handleEdit(transaction.id)}
                  class="text-blue-400 hover:text-blue-300 text-xs font-medium"
                  title="Edit transaksi"
                >
                  ✏️ Edit
                </button>
                <button
                  on:click={() => handleDelete(transaction.id)}
                  class="text-red-400 hover:text-red-300 text-xs font-medium"
                  title="Hapus transaksi"
                >
                  🗑️ Hapus
                </button>
              </div>
            {/if}
          </div>
        </div>
      {/each}
    </div>

    <!-- Summary -->
    <div class="mt-4 p-3 bg-blue-900/20 border border-blue-800/30 rounded-lg">
      <div class="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span class="text-blue-200">Total Transaksi:</span>
          <span class="font-medium ml-1 text-white">{transactions.length}</span>
        </div>
        <div>
          <span class="text-blue-200">Total Nilai:</span>
          <span class="font-medium ml-1">
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(transactions.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0))}
          </span>
        </div>
      </div>
    </div>
  {/if}
</div>