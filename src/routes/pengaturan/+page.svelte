<script lang="ts">
  // @ts-nocheck
  import { transactions, categories, financialTargets, targetUtils } from '$lib/stores';
  import { formatCurrency } from '$lib/utils';

  let showTargetForm = false;
  let editingTarget = null;
  let isEditing = false;
  let celebrationActive = false;
  let celebrationTarget = null;

  // Form data for targets
  let targetFormData = {
    type: 'savings',
    category: '',
    amount: 0,
    period: 'monthly',
    active: true
  };

  let targetErrors = [];

  function handleAddTarget() {
    targetFormData = {
      type: 'savings',
      category: '',
      amount: 0,
      period: 'monthly',
      active: true
    };
    editingTarget = null;
    isEditing = false;
    showTargetForm = true;
    targetErrors = [];
  }

  function handleEditTarget(target) {
    targetFormData = {
      type: target.type,
      category: target.category || '',
      amount: target.amount,
      period: target.period,
      active: target.active
    };
    editingTarget = target;
    isEditing = true;
    showTargetForm = true;
    targetErrors = [];
  }

  function handleDeleteTarget(targetId) {
    if (confirm('Apakah Anda yakin ingin menghapus target ini?')) {
      targetUtils.delete(targetId);
    }
  }

  function handleSaveTarget() {
    // Validate form
    targetErrors = [];
    if (targetFormData.amount <= 0) {
      targetErrors.push('Jumlah target harus lebih besar dari 0');
    }

    if (targetErrors.length > 0) {
      return;
    }

    if (isEditing && editingTarget) {
      // Update existing target
      targetUtils.update(editingTarget.id, targetFormData);
    } else {
      // Add new target
      targetUtils.add(targetFormData);
    }

    // Reset form
    showTargetForm = false;
    editingTarget = null;
    isEditing = false;
    targetFormData = {
      type: 'savings',
      category: '',
      amount: 0,
      period: 'monthly',
      active: true
    };
  }

  function handleCancelTarget() {
    showTargetForm = false;
    editingTarget = null;
    isEditing = false;
    targetErrors = [];
  }

  function triggerCelebration(target) {
    celebrationActive = true;
    celebrationTarget = target;
    
    // Automatically hide celebration after 5 seconds
    setTimeout(() => {
      celebrationActive = false;
      celebrationTarget = null;
    }, 5000);
  }

  function exportData() {
    const data = {
      categories: $categories,
      financialTargets: $financialTargets,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Calculate progress for targets
  $: activeTargets = targetUtils.getActive($financialTargets);
  $: expenseCategories = $categories.filter(c => c.type === 'expense' || c.type === 'both');
  $: targetProgress = activeTargets.map(target => {
    // Find the category for this target (if any)
    const targetCategory = target.category ? $categories.find(c => c.id === target.category) : null;
    
    // Calculate total saved for this category (or all savings if no category)
    let totalSaved = 0;
    
    if (targetCategory) {
      // If target has a specific category, sum all income transactions for that category
      totalSaved = $transactions
        .filter(t => t.type === 'income' && t.category === targetCategory.id)
        .reduce((sum, t) => sum + t.amount, 0);
    } else {
      // If no specific category, sum all transactions in "Tabungan" category
      const savingsCategory = $categories.find(c => c.name === 'Tabungan');
      if (savingsCategory) {
        totalSaved = $transactions
          .filter(t => t.type === 'income' && t.category === savingsCategory.id)
          .reduce((sum, t) => sum + t.amount, 0);
      }
    }
    
    // Calculate progress percentage
    const progressPercentage = target.amount > 0 ? Math.min(100, (totalSaved / target.amount) * 100) : 0;
    const remaining = Math.max(0, target.amount - totalSaved);
    
    return {
      ...target,
      categoryName: targetCategory ? targetCategory.name : 'Tabungan Umum',
      totalSaved,
      progressPercentage,
      remaining,
      isAchieved: progressPercentage >= 100
    };
  });
  
  // @ts-ignore
  function handleKeydown(event) {
    if (event.key === 'Enter') {
      handleSaveTarget();
    } else if (event.key === 'Escape') {
      handleCancelTarget();
    }
  }
</script>

<!-- Celebration Modal -->
{#if celebrationActive}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-md">
    <div class="bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300 rounded-3xl p-8 max-w-md w-full mx-4 text-center relative overflow-hidden shadow-2xl">
      <!-- Soft Background Gradient -->
      <div class="absolute inset-0 bg-gradient-to-br from-amber-100/30 to-yellow-200/30 rounded-3xl"></div>
      
      <!-- Enhanced Confetti Elements (Celebration + Nature Emojis Only) -->
      <div class="absolute inset-0 pointer-events-none">
        {#each Array(80) as _, i}
          <div 
            class="absolute text-2xl animate-confetti-fall"
            style="left: {Math.random() * 100}%; animation-delay: {Math.random() * 3}s; animation-duration: {3 + Math.random() * 5}s;"
          >
            {['🎉', '🎊', '💰', '🏆', '⭐', '✨', '🌸', '🌺', '🌷', '🍃', '🍀'][Math.floor(Math.random() * 11)]}
          </div>
        {/each}
      </div>
      
      <!-- Floating Elements (Celebration + Nature Emojis Only) -->
      <div class="absolute inset-0 pointer-events-none">
        {#each Array(15) as _, i}
          <div 
            class="absolute text-4xl animate-float-up"
            style="left: {Math.random() * 100}%; bottom: -50px; animation-delay: {Math.random() * 2}s; animation-duration: {4 + Math.random() * 6}s;"
          >
            {['🎉', '🎊', '🌸', '🌺'][Math.floor(Math.random() * 4)]}
          </div>
        {/each}
      </div>
      
      <div class="relative z-10">
        <div class="text-6xl mb-4 animate-bounce">🎊</div>
        <h2 class="text-3xl font-bold text-amber-900 mb-2 animate-pulse">Target Tercapai!</h2>
        <p class="text-xl text-amber-800 font-semibold mb-4">
          {celebrationTarget?.categoryName}
        </p>
        <p class="text-lg text-amber-900 mb-6">
          Kamu telah mencapai target tabungan {formatCurrency(celebrationTarget?.amount)}!
        </p>
        <button 
          on:click={() => { celebrationActive = false; celebrationTarget = null; }}
          class="bg-white text-amber-700 font-bold py-3 px-6 rounded-full hover:bg-amber-50 transition-all transform hover:scale-105 shadow-lg border-2 border-amber-200"
        >
          Lanjutkan Menabung! 💪
        </button>
      </div>
    </div>
  </div>
{/if}

<svelte:head>
  <title>Pengaturan - MoneyNest</title>
</svelte:head>

<div class="space-y-6 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
  <!-- Header -->
  <div>
    <h1 class="text-3xl font-bold text-white">Pengaturan</h1>
    <p class="mt-2 text-blue-200">Kelola target keuangan dan pengaturan aplikasi</p>
  </div>

  <!-- Financial Targets Section -->
  <div class="card">
    <div class="flex justify-between items-center mb-4">
      <h3 class="text-lg font-semibold">🎯 Target Keuangan</h3>
      {#if !showTargetForm}
        <button on:click={handleAddTarget} class="btn-primary">
          ➕ Tambah Target
        </button>
      {/if}
    </div>

    {#if showTargetForm}
      <!-- Target Form -->
      <div class="border border-gray-200 rounded-lg p-4 mb-4">
        <h4 class="font-medium mb-3">
          {isEditing ? '✏️ Edit Target' : '➕ Tambah Target Baru'}
        </h4>
        
        {#if targetErrors.length > 0}
          <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <ul class="list-disc pl-5">
              {#each targetErrors as error}
                <li>{error}</li>
              {/each}
            </ul>
          </div>
        {/if}
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Target Type -->
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1">Jenis Target</label>
            <select 
              bind:value={targetFormData.type}
              class="input-field"
              on:keydown={handleKeydown}
            >
              <option value="savings">💰 Target Tabungan</option>
              <option value="expense_limit">🚨 Batas Pengeluaran</option>
            </select>
          </div>
          
          <!-- Amount -->
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1">Jumlah Target (Rp)</label>
            <input
              type="number"
              bind:value={targetFormData.amount}
              class="input-field"
              placeholder="0"
              min="0"
              on:keydown={handleKeydown}
            />
          </div>
          
          <!-- Category (for expense limits) -->
          {#if targetFormData.type === 'expense_limit'}
            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1">Kategori</label>
              <select 
                bind:value={targetFormData.category}
                class="input-field"
                on:keydown={handleKeydown}
              >
                <option value="">-- Pilih Kategori --</option>
                {#each expenseCategories as category}
                  <option value={category.id}>{category.name}</option>
                {/each}
              </select>
            </div>
          {/if}
          
          <!-- Period -->
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1">Periode</label>
            <select 
              bind:value={targetFormData.period}
              class="input-field"
              on:keydown={handleKeydown}
            >
              <option value="monthly">Per Bulan</option>
              <option value="yearly">Per Tahun</option>
            </select>
          </div>
        </div>
        
        <!-- Active Status -->
        <div class="mt-3">
          <label class="inline-flex items-center">
            <input
              type="checkbox"
              bind:checked={targetFormData.active}
              class="rounded border-gray-300 text-finance-primary focus:ring-finance-primary"
            />
            <span class="ml-2 text-sm text-slate-300">Target aktif</span>
          </label>
        </div>
        
        <!-- Form Actions -->
        <div class="flex justify-end space-x-2 mt-4">
          <button 
            on:click={handleCancelTarget}
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-slate-300 hover:bg-white/10"
          >
            Batal
          </button>
          <button 
            on:click={handleSaveTarget}
            class="btn-primary"
          >
            {isEditing ? 'Simpan Perubahan' : 'Tambah Target'}
          </button>
        </div>
      </div>
    {:else}
      <!-- Active Targets List -->
      {#if activeTargets.length === 0}
        <p class="text-slate-400 text-center py-4">Belum ada target yang aktif</p>
      {:else}
        <div class="space-y-4">
          {#each targetProgress as target}
            <div class="border border-gray-200 rounded-lg p-4 relative overflow-hidden">
              <!-- Achievement Badge -->
              {#if target.isAchieved}
                <div class="absolute top-2 right-2 bg-gradient-to-r from-yellow-400 to-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                  🏆 TERCAPAI!
                </div>
              {/if}
              
              <div class="flex justify-between items-start mb-2">
                <div>
                  <h4 class="font-medium">
                    {target.type === 'savings' ? '💰 Target Tabungan' : '🚨 Batas Pengeluaran'}
                  </h4>
                  <p class="text-sm text-slate-300">
                    {formatCurrency(target.amount)} per {target.period === 'monthly' ? 'bulan' : 'tahun'}
                  </p>
                  {#if target.type === 'expense_limit' && target.category}
                    {#if $categories.find(c => c.id === target.category)}
                      <p class="text-xs text-gray-500 mt-1">
                        Kategori: {$categories.find(c => c.id === target.category).name}
                      </p>
                    {/if}
                  {/if}
                  
                  <!-- Progress Info -->
                  <div class="mt-2">
                    <p class="text-xs text-slate-300">
                      Terkumpul: {formatCurrency(target.totalSaved)} dari {formatCurrency(target.amount)}
                    </p>
                    <div class="w-full bg-amber-200 rounded-full h-2 mt-1">
                      <div 
                        class="bg-gradient-to-r from-green-500 to-emerald-600 h-full rounded-full transition-all duration-500 ease-out"
                        style="width: {target.progressPercentage}%"
                      ></div>
                    </div>
                    <p class="text-xs text-slate-300 mt-1">
                      {target.progressPercentage.toFixed(1)}% tercapai
                      {#if target.isAchieved}
                        <span class="font-bold text-green-600"> - TARGET TERCAPAI! 🎉</span>
                      {/if}
                    </p>
                  </div>
                </div>
                <div class="flex space-x-2">
                  <button 
                    on:click={() => handleEditTarget(target)}
                    class="text-amber-600 hover:text-amber-800"
                    title="Edit target"
                  >
                    ✏️
                  </button>
                  <button 
                    on:click={() => handleDeleteTarget(target.id)}
                    class="text-red-600 hover:text-red-800"
                    title="Hapus target"
                  >
                    🗑️
                  </button>
                  {#if target.isAchieved}
                    <button 
                      on:click={() => triggerCelebration(target)}
                      class="text-yellow-600 hover:text-yellow-800 animate-pulse"
                      title="Rayakan pencapaian!"
                    >
                      🎉
                    </button>
                  {/if}
                </div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </div>

  <!-- Data Management -->
  <div class="card">
    <h3 class="text-lg font-semibold mb-4">📊 Manajemen Data</h3>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- Export Data -->
      <div class="text-center p-4 border border-gray-200 rounded-lg">
        <div class="text-3xl mb-2">📤</div>
        <h4 class="font-medium mb-2">Export Data</h4>
        <p class="text-sm text-slate-300 mb-3">
          Unduh semua data Anda dalam format JSON
        </p>
        <button on:click={exportData} class="btn-primary w-full">
          Export Data
        </button>
      </div>
    </div>
  </div>

  <!-- App Statistics -->
  <div class="card">
    <h3 class="text-lg font-semibold mb-4">📈 Statistik Aplikasi</h3>
    
    <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
      <div class="text-center">
        <div class="text-2xl font-bold text-blue-600" title="Jumlah transaksi dengan nilai lebih dari 0">{$transactions.filter(t => t.amount > 0).length}</div>
        <div class="text-sm text-slate-300">Total Transaksi Aktif</div>
      </div>
      
      <div class="text-center">
        <div class="text-2xl font-bold text-green-600">{$categories.length}</div>
        <div class="text-sm text-slate-300">Total Kategori</div>
      </div>
      
      <div class="text-center">
        <div class="text-2xl font-bold text-purple-600">{$financialTargets.length}</div>
        <div class="text-sm text-slate-300">Total Target</div>
      </div>
    </div>
  </div>
</div>