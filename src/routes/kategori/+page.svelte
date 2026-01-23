<script lang="ts">
  // @ts-nocheck
  import { categories, categoryUtils, transactions, transactionUtils } from '$lib/stores';
  import { generateRandomColor, formatCurrency } from '$lib/utils';
  import CategoryTransactionForm from '$lib/components/CategoryTransactionForm.svelte';
  import CategoryTransactionList from '$lib/components/CategoryTransactionList.svelte';

  let showForm = false;
  let editingCategory = null;
  let isEditing = false;
  let expandedCategory = null;
  let showTransactionForm = null; // ID of category for which to show transaction form

  // Form data
  let formData = {
    name: '',
    color: generateRandomColor(),
    type: 'expense'
  };

  let errors = [];

  function handleAddNew() {
    formData = {
      name: '',
      color: generateRandomColor(),
      type: 'expense'
    };
    editingCategory = null;
    isEditing = false;
    showForm = true;
    errors = [];
  }

  function handleEdit(category) {
    formData = {
      name: category.name,
      color: category.color,
      type: category.type
    };
    editingCategory = category;
    isEditing = true;
    showForm = true;
    errors = [];
  }

  function handleDelete(categoryId) {
    if (confirm('Apakah Anda yakin ingin menghapus kategori ini?')) {
      categoryUtils.delete(categoryId);
    }
  }

  function validateForm() {
    errors = [];

    if (!formData.name.trim()) {
      errors.push('Nama kategori harus diisi');
    }

    // Check for duplicate names (excluding current when editing)
    const isDuplicate = $categories.some(c => 
      c.name.toLowerCase() === formData.name.toLowerCase() && 
      (!isEditing || c.id !== editingCategory?.id)
    );

    if (isDuplicate) {
      errors.push('Nama kategori sudah ada');
    }

    if (!formData.color) {
      errors.push('Warna kategori harus dipilih');
    }

    return errors.length === 0;
  }

  function handleSubmit() {
    if (!validateForm()) {
      return;
    }

    if (isEditing && editingCategory) {
      categoryUtils.update(editingCategory.id, formData);
    } else {
      categoryUtils.add(formData);
    }

    handleCancel();
  }

  function handleCancel() {
    showForm = false;
    editingCategory = null;
    isEditing = false;
    errors = [];
  }

  function getCategoryUsageCount(categoryId) {
    return $transactions.filter(t => t.category === categoryId).length;
  }

  function getCategoryTransactions(categoryId) {
    return $transactions.filter(t => t.category === categoryId);
  }

  function getCategoryTotalAmount(categoryId) {
    return $transactions
      .filter(t => t.category === categoryId)
      .reduce((total, t) => total + t.amount, 0);
  }

  function getCategoryIncomeAmount(categoryId) {
    return $transactions
      .filter(t => t.category === categoryId && t.type === 'income')
      .reduce((total, t) => total + t.amount, 0);
  }

  function getCategoryExpenseAmount(categoryId) {
    return $transactions
      .filter(t => t.category === categoryId && t.type === 'expense')
      .reduce((total, t) => total + t.amount, 0);
  }

  function toggleCategoryExpansion(categoryId) {
    expandedCategory = expandedCategory === categoryId ? null : categoryId;
  }

  function handleShowTransactionForm(categoryId) {
    showTransactionForm = categoryId;
  }

  function handleTransactionSubmit(event) {
    const transactionData = event.detail;
    transactionUtils.add(transactionData);
    showTransactionForm = null;
  }

  function handleTransactionCancel() {
    showTransactionForm = null;
  }

  function handleTransactionEdit(event) {
    const { id, amount, type, description, date } = event.detail;
    const updates = { amount: amount };
    
    // Only update type if it's provided (for backward compatibility)
    if (type) {
      updates.type = type;
    }
    
    // Update description (can be undefined to remove description)
    updates.description = description;
    
    // Update date if provided
    if (date) {
      updates.date = date;
    }
    
    transactionUtils.update(id, updates);
  }

  function handleTransactionDelete(event) {
    const transactionId = event.detail;
    transactionUtils.delete(transactionId);
  }

  $: incomeCategories = categoryUtils.getByType('income', $categories);
  $: expenseCategories = categoryUtils.getByType('expense', $categories);
  $: bothCategories = $categories.filter(c => c.type === 'both');
</script>

<svelte:head>
  <title>Kategori - MoneyNest</title>
</svelte:head>

<div class="space-y-6 w-full">
  <!-- Header -->
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-white drop-shadow-md">Manajemen Kategori</h1>
        <p class="mt-2 text-blue-200">Kelola kategori untuk transaksi Anda</p>
      </div>
      
      {#if !showForm}
        <button on:click={handleAddNew} class="btn-primary">
          ➕ Tambah Kategori
        </button>
      {/if}
    </div>
  </div>

  <!-- Category Form -->
  {#if showForm}
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">
          {isEditing ? 'Edit Kategori' : 'Tambah Kategori Baru'}
        </h3>

        {#if errors.length > 0}
          <div class="bg-red-900/20 border border-red-800/50 rounded-md p-3 mb-4">
            <ul class="text-red-300 text-sm">
              {#each errors as error}
                <li>• {error}</li>
              {/each}
            </ul>
          </div>
        {/if}

        <form on:submit|preventDefault={handleSubmit} class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Name -->
            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1">
                Nama Kategori
              </label>
              <input
                type="text"
                bind:value={formData.name}
                class="input-field"
                placeholder="Masukkan nama kategori"
              />
            </div>

            <!-- Color -->
            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1">
                Warna
              </label>
              <div class="flex gap-2">
                <input
                  type="color"
                  bind:value={formData.color}
                  class="w-12 h-10 border border-gray-300 rounded-md cursor-pointer"
                />
                <input
                  type="text"
                  bind:value={formData.color}
                  class="input-field flex-1"
                  placeholder="#000000"
                />
              </div>
            </div>

            <!-- Type -->
            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1">
                Tipe Kategori
              </label>
              <select bind:value={formData.type} class="input-field">
                <option value="expense">Pengeluaran</option>
                <option value="income">Pemasukan</option>
                <option value="both">Keduanya</option>
              </select>
            </div>
          </div>

          <div class="flex gap-3">
            <button type="submit" class="btn-primary">
              {isEditing ? 'Update Kategori' : 'Simpan Kategori'}
            </button>
            <button type="button" on:click={handleCancel} class="btn-secondary">
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  {/if}

  <!-- Categories Display -->
  {#if !showForm}
    <div class="w-full px-4 sm:px-6 lg:px-8">
      <!-- Categories Grid Layout -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <!-- Income Categories -->
        <div class="card">
          <h3 class="text-lg font-semibold mb-4 text-green-400">📈 Kategori Pemasukan</h3>
          {#if incomeCategories.length === 0}
            <p class="text-gray-500 text-center py-4">Belum ada kategori pemasukan</p>
          {:else}
            <div class="space-y-4">
              {#each incomeCategories as category}
                <div class="border border-white/10 rounded-lg overflow-hidden">
                  <!-- Category Header -->
                  <div class="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 transition-colors">
                    <div class="flex items-center space-x-3">
                      <div 
                        class="w-4 h-4 rounded-full" 
                        style="background-color: {category.color}"
                      ></div>
                      <div>
                        <div class="font-medium text-white">{category.name}</div>
                        <div class="text-sm text-slate-400">
                          {getCategoryUsageCount(category.id)} transaksi
                        </div>
                        <div class="text-sm font-semibold text-green-400">
                          {formatCurrency(getCategoryIncomeAmount(category.id))}
                        </div>
                      </div>
                    </div>
                    <div class="flex flex-wrap gap-1">
                      <button
                        on:click={() => handleShowTransactionForm(category.id)}
                        class="text-green-600 hover:text-green-800 text-xs font-medium px-2 py-1 rounded hover:bg-green-50"
                        title="Tambah transaksi ke kategori ini"
                      >
                        ➕ Tambah
                      </button>
                      <button
                        on:click={() => toggleCategoryExpansion(category.id)}
                        class="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 rounded hover:bg-blue-50"
                      >
                        {expandedCategory === category.id ? '📋 Tutup' : '📋 Lihat'}
                      </button>
                      <button
                        on:click={() => handleEdit(category)}
                        class="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 rounded hover:bg-blue-50"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        on:click={() => handleDelete(category.id)}
                        class="text-red-600 hover:text-red-800 text-xs px-2 py-1 rounded hover:bg-red-50"
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  </div>
                  
                  <!-- Transaction Form -->
                  {#if showTransactionForm === category.id}
                    <div class="p-4 border-t border-gray-200 bg-green-50">
                      <CategoryTransactionForm
                        categoryId={category.id}
                        categoryName={category.name}
                        categoryType={category.type}
                        on:submit={handleTransactionSubmit}
                        on:cancel={handleTransactionCancel}
                      />
                    </div>
                  {/if}
                  
                  <!-- Category Transactions -->
                  {#if expandedCategory === category.id}
                    {@const categoryTransactions = getCategoryTransactions(category.id)}
                    <div class="p-4 border-t border-white/10 bg-black/20">
                      <CategoryTransactionList
                        transactions={categoryTransactions}
                        categoryName={category.name}
                        categoryId={category.id}
                        on:edit={handleTransactionEdit}
                        on:delete={handleTransactionDelete}
                      />
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          {/if}
        </div>

        <!-- Expense Categories -->
        <div class="card">
          <h3 class="text-lg font-semibold mb-4 text-red-400">📉 Kategori Pengeluaran</h3>
          {#if expenseCategories.length === 0}
            <p class="text-slate-400 text-center py-4">Belum ada kategori pengeluaran</p>
          {:else}
            <div class="space-y-4">
              {#each expenseCategories as category}
                <div class="border border-white/10 rounded-lg overflow-hidden">
                  <!-- Category Header -->
                  <div class="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 transition-colors">
                    <div class="flex items-center space-x-3">
                      <div 
                        class="w-4 h-4 rounded-full" 
                        style="background-color: {category.color}"
                      ></div>
                      <div>
                        <div class="font-medium text-white">{category.name}</div>
                        <div class="text-sm text-slate-400">
                          {getCategoryUsageCount(category.id)} transaksi
                        </div>
                        <div class="text-sm font-semibold text-red-400">
                          {formatCurrency(getCategoryExpenseAmount(category.id))}
                        </div>
                      </div>
                    </div>
                    <div class="flex flex-wrap gap-1">
                      <button
                        on:click={() => handleShowTransactionForm(category.id)}
                        class="text-green-600 hover:text-green-800 text-xs font-medium px-2 py-1 rounded hover:bg-green-50"
                        title="Tambah transaksi ke kategori ini"
                      >
                        ➕ Tambah
                      </button>
                      <button
                        on:click={() => toggleCategoryExpansion(category.id)}
                        class="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 rounded hover:bg-blue-50"
                      >
                        {expandedCategory === category.id ? '📋 Tutup' : '📋 Lihat'}
                      </button>
                      <button
                        on:click={() => handleEdit(category)}
                        class="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 rounded hover:bg-blue-50"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        on:click={() => handleDelete(category.id)}
                        class="text-red-600 hover:text-red-800 text-xs px-2 py-1 rounded hover:bg-red-50"
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  </div>
                  
                  <!-- Transaction Form -->
                  {#if showTransactionForm === category.id}
                    <div class="p-4 border-t border-gray-200 bg-red-50">
                      <CategoryTransactionForm
                        categoryId={category.id}
                        categoryName={category.name}
                        categoryType={category.type}
                        on:submit={handleTransactionSubmit}
                        on:cancel={handleTransactionCancel}
                      />
                    </div>
                  {/if}
                  
                  <!-- Category Transactions -->
                  {#if expandedCategory === category.id}
                    {@const categoryTransactions = getCategoryTransactions(category.id)}
                    <div class="p-4 border-t border-white/10 bg-black/20">
                      <CategoryTransactionList
                        transactions={categoryTransactions}
                        categoryName={category.name}
                        categoryId={category.id}
                        on:edit={handleTransactionEdit}
                        on:delete={handleTransactionDelete}
                      />
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          {/if}
        </div>
      </div>

      <!-- Both Categories (if any) -->
      {#if bothCategories.length > 0}
        <div class="card mt-8">
          <h3 class="text-lg font-semibold mb-4 text-blue-400">🔄 Kategori Universal</h3>
          <div class="space-y-4">
            {#each bothCategories as category}
              <div class="border border-white/10 rounded-lg overflow-hidden">
                <!-- Category Header -->
                <div class="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 transition-colors">
                  <div class="flex items-center space-x-3">
                    <div 
                      class="w-4 h-4 rounded-full" 
                      style="background-color: {category.color}"
                    ></div>
                    <div>
                      <div class="font-medium">{category.name}</div>
                      <div class="text-sm text-slate-400">
                        {getCategoryUsageCount(category.id)} transaksi
                      </div>
                      <div class="text-sm font-semibold text-blue-400">
                        {formatCurrency(getCategoryTotalAmount(category.id))}
                      </div>
                    </div>
                  </div>
                  <div class="flex flex-wrap gap-1">
                    <button
                      on:click={() => handleShowTransactionForm(category.id)}
                      class="text-purple-600 hover:text-purple-800 text-xs font-medium px-2 py-1 rounded hover:bg-purple-50"
                      title="Tambah transaksi ke kategori ini"
                    >
                      ➕ Tambah
                    </button>
                    <button
                      on:click={() => toggleCategoryExpansion(category.id)}
                      class="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 rounded hover:bg-blue-50"
                    >
                      {expandedCategory === category.id ? '📋 Tutup' : '📋 Lihat'}
                    </button>
                    <button
                      on:click={() => handleEdit(category)}
                      class="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 rounded hover:bg-blue-50"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      on:click={() => handleDelete(category.id)}
                      class="text-red-600 hover:text-red-800 text-xs px-2 py-1 rounded hover:bg-red-50"
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                </div>
                
                <!-- Transaction Form -->
                {#if showTransactionForm === category.id}
                  <div class="p-4 border-t border-gray-200 bg-blue-50">
                    <CategoryTransactionForm
                      categoryId={category.id}
                      categoryName={category.name}
                      categoryType={category.type}
                      on:submit={handleTransactionSubmit}
                      on:cancel={handleTransactionCancel}
                    />
                  </div>
                {/if}
                
                <!-- Category Transactions -->
                {#if expandedCategory === category.id}
                  {@const categoryTransactions = getCategoryTransactions(category.id)}
                  <div class="p-4 border-t border-gray-200 bg-gray-50">
                    <CategoryTransactionList
                      transactions={categoryTransactions}
                      categoryName={category.name}
                      categoryId={category.id}
                      on:edit={handleTransactionEdit}
                      on:delete={handleTransactionDelete}
                    />
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {/if}

  <!-- Category Statistics -->
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="card text-center">
        <div class="text-2xl font-bold text-green-400">
          {incomeCategories.length}
        </div>
        <div class="text-sm text-slate-300">Kategori Pemasukan</div>
      </div>
      
      <div class="card text-center">
        <div class="text-2xl font-bold text-red-400">
          {expenseCategories.length}
        </div>
        <div class="text-sm text-slate-300">Kategori Pengeluaran</div>
      </div>
      
      <div class="card text-center">
        <div class="text-2xl font-bold text-cyan-400">
          {$categories.length}
        </div>
        <div class="text-sm text-slate-300">Total Kategori</div>
      </div>
    </div>
  </div>
</div>