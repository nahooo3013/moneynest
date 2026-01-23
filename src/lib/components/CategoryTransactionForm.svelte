<script lang="ts">
  // @ts-nocheck
  import { createEventDispatcher } from 'svelte';
  import { editableMonthlyBalance } from '$lib/stores';

  export let categoryId = '';
  export let categoryName = '';
  export let categoryType = 'expense'; // 'income', 'expense', or 'both'

  const dispatch = createEventDispatcher();

  let transaction = {
    type: categoryType === 'income' ? 'income' : 'expense',
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  };

  let errors = [];

  function validateForm() {
    errors = [];

    if (!transaction.amount || transaction.amount <= 0) {
      errors.push('Jumlah harus lebih dari 0');
    }

    if (!transaction.description || transaction.description.trim() === '') {
      errors.push('Deskripsi harus diisi');
    }

    if (!transaction.date) {
      errors.push('Tanggal harus diisi');
    }

    return errors.length === 0;
  }

  function handleSubmit() {
    if (!validateForm()) {
      return;
    }

    const transactionData = {
      ...transaction,
      category: categoryId,
      id: `trans_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    dispatch('submit', transactionData);
    
    // If this is a savings transaction (Tabungan category), update the editable monthly balance
    if (categoryId === '11' && transaction.type === 'income') {
      editableMonthlyBalance.update(current => current + transaction.amount);
    }
    
    // Reset form
    transaction = {
      type: categoryType === 'income' ? 'income' : 'expense',
      amount: 0,
      description: '',
      date: new Date().toISOString().split('T')[0],
      notes: ''
    };
  }

  function handleCancel() {
    dispatch('cancel');
  }
</script>

<div class="bg-slate-800/80 p-4 rounded-lg border border-white/10">
  <h4 class="font-medium text-white mb-3">
    ➕ Tambah Transaksi ke "{categoryName}"
  </h4>

  {#if errors.length > 0}
    <div class="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
      <ul class="text-red-700 text-sm">
        {#each errors as error}
          <li>• {error}</li>
        {/each}
      </ul>
    </div>
  {/if}

  <form on:submit|preventDefault={handleSubmit} class="space-y-3">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      <!-- Transaction Type (for 'both' categories) -->
      {#if categoryType === 'both'}
        <div>
          <label for="type" class="block text-sm font-medium text-slate-300 mb-1">
            Tipe Transaksi
          </label>
          <select id="type" bind:value={transaction.type} class="input-field bg-slate-700 text-white border-slate-600">
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
        </div>
      {/if}

      <!-- Amount -->
      <div class="{categoryType === 'both' ? '' : 'md:col-span-2'}">
        <label for="amount" class="block text-sm font-medium text-slate-300 mb-1">
          Jumlah (Rp)
        </label>
        <input
          id="amount"
          type="number"
          bind:value={transaction.amount}
          min="0"
          step="1000"
          class="input-field bg-slate-700 text-white border-slate-600 focus:ring-blue-500"
          placeholder="0"
        />
      </div>

      <!-- Description -->
      <div class="md:col-span-2">
        <label for="description" class="block text-sm font-medium text-slate-300 mb-1">
          Deskripsi
        </label>
        <input
          id="description"
          type="text"
          bind:value={transaction.description}
          class="input-field bg-slate-700 text-white border-slate-600 focus:ring-blue-500"
          placeholder="Masukkan deskripsi transaksi"
        />
      </div>

      <!-- Date -->
      <div>
        <label for="date" class="block text-sm font-medium text-slate-300 mb-1">
          Tanggal
        </label>
        <input
          id="date"
          type="date"
          bind:value={transaction.date}
          class="input-field bg-slate-700 text-white border-slate-600 focus:ring-blue-500"
        />
      </div>

      <!-- Notes -->
      <div>
        <label for="notes" class="block text-sm font-medium text-slate-300 mb-1">
          Catatan (Opsional)
        </label>
        <input
          id="notes"
          type="text"
          bind:value={transaction.notes}
          class="input-field bg-slate-700 text-white border-slate-600 focus:ring-blue-500"
          placeholder="Catatan tambahan..."
        />
      </div>
    </div>

    <div class="flex gap-2 pt-2">
      <button type="submit" class="btn-primary text-sm">
        💾 Simpan Transaksi
      </button>
      <button type="button" on:click={handleCancel} class="btn-secondary text-sm">
        ❌ Batal
      </button>
    </div>
  </form>
</div>