<script lang="ts">
  import { onMount } from 'svelte';
  import { transactions, categories, financialTargets, transactionUtils, editableMonthlyBalance, initialMonthlyBalance, currentMonth, resetAllBalances } from '$lib/stores';
  import { formatCurrency } from '$lib/utils';
  import MonthlySavingsSummary from '$lib/components/MonthlySavingsSummary.svelte';

  let totalIncome = 0;
  let totalExpense = 0;
  let balance = 0;
  let monthlyBalance = 0;
  let isEditingMonthlyBalance = false;
  let editingMonthlyBalanceValue = 0;
  let isSettingInitialBalance = false;
  let activeSavingsTargets = [];
  let savingsProgress = [];
  let celebrationActive = false;
  let celebrationTarget = null;
  let monthlySavingsData = [];
  let totalSavingsYear = 0; // New variable for annual savings

  function handleResetAllAmounts() {
    if (confirm('Apakah Anda yakin ingin mengatur semua nominal transaksi menjadi Rp 0?\n\nTindakan ini tidak dapat dibatalkan.')) {
      transactionUtils.resetAllAmounts();
      alert('Semua nominal transaksi telah diatur menjadi Rp 0. Anda dapat mengeditnya di halaman Kategori.');
    }
  }

  function handleResetAllBalances() {
    if (confirm('Apakah Anda yakin ingin mereset semua saldo menjadi Rp 0?\n\nTindakan ini akan mereset seluruh saldo dan tidak dapat dibatalkan.')) {
      resetAllBalances();
      alert('Semua saldo telah direset menjadi Rp 0.');
    }
  }

  function handleEditMonthlyBalance() {
    isEditingMonthlyBalance = true;
    editingMonthlyBalanceValue = $editableMonthlyBalance;
  }

  function handleSetInitialBalance() {
    // Check if we should move to next month (Zero-Based Budgeting)
    if ($editableMonthlyBalance === 0) {
      if (confirm('Saldo bulan ini sudah Rp 0 (Habis/Teralokasi semua).\n\nApakah Anda ingin mengatur Saldo Awal untuk BULAN DEPAN?')) {
         // Calculate next month
         const date = new Date($currentMonth + '-01');
         date.setMonth(date.getMonth() + 1);
         const nextMonthStr = date.toISOString().slice(0, 7);
         
         const amount = parseFloat(prompt(`Masukkan saldo awal untuk bulan ${nextMonthStr}:`) || '0');
         if (amount >= 0) {
           initialMonthlyBalance.set(amount);
           editableMonthlyBalance.set(amount);
           currentMonth.set(nextMonthStr);
           alert(`Berhasil berpindah ke periode bulan ${nextMonthStr} dengan saldo awal ${formatCurrency(amount)}`);
           return;
         }
      }
    }

    const currentMonthStr = $currentMonth; // Use stored month as current context
    const amount = parseFloat(prompt('Masukkan saldo awal bulan ini:') || '0');
    
    if (amount >= 0) {
      // Set initial balance for the month
      initialMonthlyBalance.set(amount);
      // Also update the current editable balance to match the initial balance
      editableMonthlyBalance.set(amount);
      currentMonth.set(currentMonthStr);
      
      // Don't create any transactions when setting initial balance
      // The initial balance should not affect the total income display
      alert(`Saldo awal bulan ini berhasil diatur: ${formatCurrency(amount)}`);
    }
  }

  function handleSaveMonthlyBalance() {
    if (editingMonthlyBalanceValue < 0) {
      alert('Saldo tidak boleh negatif');
      return;
    }
    
    // Update the store with the new value
    editableMonthlyBalance.set(editingMonthlyBalanceValue);
    isEditingMonthlyBalance = false;
  }

  function handleCancelEditMonthlyBalance() {
    isEditingMonthlyBalance = false;
    editingMonthlyBalanceValue = $editableMonthlyBalance;
  }

  // Function to allocate remaining balance to savings
  function handleAllocateToSavings() {
    const remainingBalance = $editableMonthlyBalance;
    
    if (remainingBalance <= 0) {
      alert('Tidak ada sisa uang yang dapat dialokasikan ke tabungan.');
      return;
    }
    
    if (confirm(`Apakah Anda yakin ingin mengalokasikan sisa uang sebesar ${formatCurrency(remainingBalance)} ke tabungan?`)) {
      // Check if there's already a "sisa saldo" transaction for this month
      const currentMonthStr = new Date().toISOString().slice(0, 7);
      const existingTransactionIndex = $transactions.findIndex(
        t => t.date.startsWith(currentMonthStr) && 
             t.category === '11' && 
             t.notes?.includes('Sisa saldo bulan ini')
      );
      
      if (existingTransactionIndex !== -1) {
        // Update existing transaction
        const existingTransaction = $transactions[existingTransactionIndex];
        transactionUtils.update(existingTransaction.id, { 
          amount: remainingBalance,
          date: new Date().toISOString().split('T')[0]
        });
        
        alert(`Berhasil mengalokasikan ${formatCurrency(remainingBalance)} ke tabungan.`);
      } else {
        // Create new transaction
        const savingsTransaction = transactionUtils.allocateRemainingToSavings();
        
        if (savingsTransaction) {
          alert(`Berhasil mengalokasikan ${formatCurrency(remainingBalance)} ke tabungan.`);
        } else {
          alert('Gagal mengalokasikan sisa uang ke tabungan.');
        }
      }
      
      // With our new logic, we don't set the balance to zero since it should reflect income
      // The balance will automatically update when the transaction is added/updated
    }
  }

  // @ts-ignore
  function handleKeydown(event) {
    if (event.key === 'Enter') {
      handleSaveMonthlyBalance();
    } else if (event.key === 'Escape') {
      handleCancelEditMonthlyBalance();
    }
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

  // Initialize stores when component mounts
  onMount(() => {
    // Initialize stores
    transactions.init();
    categories.init();
    financialTargets.init();
    editableMonthlyBalance.init();
    initialMonthlyBalance.init();
    currentMonth.init();
    
    // Check if it's a new month and reset if needed
    // Don't create transactions when carrying over balance
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    if ($currentMonth !== currentMonthStr) {
      // It's a new month, carry over the remaining balance as initial balance
      initialMonthlyBalance.set($editableMonthlyBalance);
      currentMonth.set(currentMonthStr);
    }
  });

  // Calculate totals from transactions
  $: {
    // Calculate current month totals
    const currentMonthIso = new Date().toISOString().slice(0, 7); // YYYY-MM
    const monthlyTransactions = $transactions.filter(t => t.date.startsWith(currentMonthIso));
    
    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyExpense = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Update display values to reflect CURRENT MONTH ONLY
    totalIncome = monthlyIncome;
    totalExpense = monthlyExpense;
    balance = totalIncome - totalExpense;
    
    // Set monthly balance to the remaining monthly balance (Cash on Hand)
    // This correctly includes Initial Balance + Income - Expense
    monthlyBalance = $editableMonthlyBalance;
    
    // Calculate savings progress
    activeSavingsTargets = $financialTargets.filter(t => t.type === 'savings' && t.active);
    
    savingsProgress = activeSavingsTargets.map(target => {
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
      
      // Check if target is achieved and wasn't previously achieved
      const isAchieved = progressPercentage >= 100;
      
      return {
        ...target,
        categoryName: targetCategory ? targetCategory.name : 'Tabungan Umum',
        totalSaved,
        progressPercentage,
        remaining: Math.max(0, target.amount - totalSaved),
        isAchieved
      };
    });
    
    // Check if any target was just achieved for the first time
    // ONLY TRIGGER if the monthly balance is 0 (all money allocated)
    if (monthlyBalance === 0) {
      const newlyAchievedTarget = savingsProgress.find(target => target.isAchieved && target.progressPercentage >= 100);
      if (newlyAchievedTarget) {
        triggerCelebration(newlyAchievedTarget);
      }
    }
    
    // Prepare monthly savings data for the summary component in chronological order
    // Group transactions by month
    const transactionsByMonth = {};
    $transactions.forEach(transaction => {
      const month = transaction.date.substring(0, 7); // YYYY-MM
      if (!transactionsByMonth[month]) {
        transactionsByMonth[month] = [];
      }
      transactionsByMonth[month].push(transaction);
    });
    
    // Convert to array and sort by month chronologically
    monthlySavingsData = Object.keys(transactionsByMonth)
      .map(month => ({
        month,
        transactions: transactionsByMonth[month]
      }))
      .sort((a, b) => a.month.localeCompare(b.month)); // Sort ascending (chronological order)
      
    // Calculate Total Annual Savings
    // Exactly matching logic in MonthlySavingsSummary.svelte
    const currentYearStr = new Date().getFullYear().toString();
    
    // Find "Tabungan" category dynamically like in MonthlySavingsSummary
    const savingsCategory = $categories.find(c => c.name === 'Tabungan');
    const savingsCategoryId = savingsCategory ? savingsCategory.id : '11'; // Fallback to '11' if not found
    
    totalSavingsYear = $transactions
      .filter(t => {
        const isThisYear = t.date.startsWith(currentYearStr);
        const isIncome = t.type === 'income';
        // Match logic with MonthlySavingsSummary: Only count category 'Tabungan'
        const isGeneralSavings = t.category === savingsCategoryId;
        
        return isThisYear && isIncome && isGeneralSavings;
      })
      .reduce((sum, t) => sum + t.amount, 0);
  }
</script>

<!-- Main Dashboard Content -->
<div class="max-w-6xl mx-auto px-4 py-8">
  <!-- Celebration Banner -->
  {#if celebrationActive && celebrationTarget}
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div class="bg-gradient-to-br from-blue-600 to-indigo-800 p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 text-center transform animate-pulse">
        <div class="text-6xl mb-4">🎉</div>
        <h2 class="text-2xl font-bold text-white mb-2">Selamat!</h2>
        <p class="text-white mb-4">
          Anda telah mencapai target tabungan <span class="font-bold">{celebrationTarget.name}</span> sebesar {formatCurrency(celebrationTarget.amount)}!
        </p>
        <button 
          on:click={() => { celebrationActive = false; celebrationTarget = null; }}
          class="bg-white text-blue-800 font-bold py-2 px-6 rounded-full hover:bg-gray-100 transition-colors"
        >
          Tutup
        </button>
      </div>
    </div>
  {/if}

  <!-- Header -->
  <div class="mb-8 text-center">
    <h1 class="text-3xl md:text-4xl font-bold text-white mb-2 drop-shadow-lg">💰 Aplikasi Pengelola Keuangan Pribadi</h1>
    <p class="text-blue-100">Kelola keuangan Anda dengan mudah dan efisien</p>
  </div>

  <!-- Monthly Balance Card -->
  <div class="mb-8 card bg-gradient-to-r from-slate-800/90 to-blue-900/90 text-white backdrop-blur-lg border border-white/10 rounded-xl shadow-lg p-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between">
      <div class="flex-1">
        <p class="text-sm font-medium text-white/80">Saldo Bulan Ini</p>
        <p class="text-xs text-white/60 mb-1">Saldo awal: {formatCurrency($initialMonthlyBalance)}</p>
        {#if isEditingMonthlyBalance}
          <div class="flex flex-col">
            <div class="flex items-center space-x-2 mt-1">
              <input
                type="number"
                bind:value={editingMonthlyBalanceValue}
                on:keydown={handleKeydown}
                class="bg-white/20 border border-white/30 rounded px-2 py-1 text-white placeholder-white/60 text-lg font-bold w-32"
                placeholder="0"
                min="0"
                autofocus
              />
              <button
                on:click={handleSaveMonthlyBalance}
                class="bg-white/20 hover:bg-white/30 rounded px-2 py-1 text-xs font-medium transition-colors"
                title="Simpan"
              >
                ✓
              </button>
              <button
                on:click={handleCancelEditMonthlyBalance}
                class="bg-white/20 hover:bg-white/30 rounded px-2 py-1 text-xs font-medium transition-colors"
                title="Batal"
              >
                ✗
              </button>
            </div>
            <p class="text-sm text-white/90 mt-1 font-medium italic">
              {formatCurrency(editingMonthlyBalanceValue)}
            </p>
          </div>
        {:else}
          <div class="flex items-center space-x-2">
            <p class="text-2xl font-bold">{formatCurrency($editableMonthlyBalance)}</p>
            <div class="flex space-x-1">
              <button
                on:click={handleEditMonthlyBalance}
                class="bg-white/20 hover:bg-white/30 rounded px-2 py-1 text-xs font-medium transition-colors"
                title="Edit saldo saat ini"
              >
                ✏️
              </button>
              <button
                on:click={handleSetInitialBalance}
                class="bg-white/20 hover:bg-white/30 rounded px-2 py-1 text-xs font-medium transition-colors"
                title="Atur saldo awal bulan"
              >
                🔄
              </button>
              <!-- Allocate to Savings Button -->
              {#if $editableMonthlyBalance > 0}
                <button
                  on:click={handleAllocateToSavings}
                  class="bg-green-600 hover:bg-green-700 rounded px-2 py-1 text-xs font-medium transition-colors flex items-center"
                  title="Alokasikan sisa uang ke tabungan"
                >
                  💰
                </button>
              {/if}
            </div>
          </div>
          {#if $initialMonthlyBalance > 0}
            <p class="text-xs text-white/60 mt-1">
              Terpakai: {formatCurrency($initialMonthlyBalance - $editableMonthlyBalance)}
            </p>
          {/if}
        {/if}
      </div>
      <div class="text-4xl opacity-80">📅</div>
    </div>
  </div>

  <!-- Financial Summary Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    <!-- Total Income -->
    <div class="card bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl shadow-lg p-6 backdrop-blur-lg border border-white/20">
      <div class="flex items-center">
        <div class="text-3xl mr-4">💰</div>
        <div>
          <div class="text-sm opacity-90">Total Pemasukan</div>
          <div class="text-2xl font-bold">{formatCurrency(totalIncome)}</div>
        </div>
      </div>
    </div>

    <!-- Total Expense -->
    <div class="card bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl shadow-lg p-6 backdrop-blur-lg border border-white/20">
      <div class="flex items-center">
        <div class="text-3xl mr-4">💸</div>
        <div>
          <div class="text-sm opacity-90">Total Pengeluaran</div>
          <div class="text-2xl font-bold">{formatCurrency(totalExpense)}</div>
        </div>
      </div>
    </div>

    <!-- Net Balance -->
    <div class="card bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6 backdrop-blur-lg border border-white/20">
      <div class="flex items-center">
        <div class="text-3xl mr-4">📊</div>
        <div>
          <div class="text-sm opacity-90">Saldo Bersih</div>
          <div class="text-2xl font-bold">{formatCurrency(balance)}</div>
        </div>
      </div>
    </div>
    
    <!-- Total Annual Savings -->
    <div class="card bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl shadow-lg p-6 backdrop-blur-lg border border-white/20">
      <div class="flex items-center">
        <div class="text-3xl mr-4">💎</div>
        <div>
          <div class="text-sm opacity-90">Total Tabungan {new Date().getFullYear()}</div>
          <div class="text-2xl font-bold">{formatCurrency(totalSavingsYear)}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- Monthly Savings Summary -->
  <div class="mb-8">
    <MonthlySavingsSummary monthlyData={monthlySavingsData} />
  </div>

  <!-- Reset Buttons -->
  <div class="text-center mt-8 space-y-4">
    <div>
      <button 
        on:click={handleResetAllAmounts}
        class="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-full transition-colors shadow-md"
      >
        Reset Semua Nominal Transaksi
      </button>
      <p class="text-sm text-gray-600 mt-2">Gunakan tombol ini untuk mengatur semua nominal transaksi menjadi Rp 0</p>
    </div>
    
    <div>
      <button 
        on:click={handleResetAllBalances}
        class="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-6 rounded-full transition-colors shadow-md"
      >
        Reset Semua Saldo Menjadi 0
      </button>
      <p class="text-sm text-gray-600 mt-2">Gunakan tombol ini untuk mereset semua saldo menjadi Rp 0</p>
    </div>
  </div>
</div>

<style>
  .card {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
  }
  
  /* Background animation classes */
  @keyframes float-1 {
    0%, 100% { transform: translateY(0) translateX(0); }
    50% { transform: translateY(-20px) translateX(10px); }
  }
  
  @keyframes float-2 {
    0%, 100% { transform: translateY(0) translateX(0); }
    50% { transform: translateY(-15px) translateX(-10px); }
  }
  
  @keyframes pulse-glow {
    0%, 100% { opacity: 0.15; transform: scale(1); }
    50% { opacity: 0.25; transform: scale(1.05); }
  }
  
  @keyframes spin-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  
  @keyframes slide-up-down {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  
  @keyframes fade-in-out {
    0%, 100% { opacity: 0.15; }
    50% { opacity: 0.25; }
  }
  
  @keyframes drift {
    0% { transform: translate(0, 0) rotate(0deg); }
    25% { transform: translate(5px, -5px) rotate(5deg); }
    50% { transform: translate(10px, 0) rotate(0deg); }
    75% { transform: translate(5px, 5px) rotate(-5deg); }
    100% { transform: translate(0, 0) rotate(0deg); }
  }
  
  @keyframes leaf-float {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-15px) rotate(5deg); }
  }
  
  @keyframes leaf-sway {
    0%, 100% { transform: translateX(0) rotate(0deg); }
    50% { transform: translateX(10px) rotate(3deg); }
  }
  
  @keyframes leaf-bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-12px); }
  }
  
  @keyframes leaf-glow {
    0%, 100% { opacity: 0.2; }
    50% { opacity: 0.35; }
  }
  
  @keyframes leaf-rotate {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .bg-shape {
    position: absolute;
    pointer-events: none;
  }
  
  .float-1 {
    animation: float-1 8s ease-in-out infinite;
  }
  
  .float-2 {
    animation: float-2 6s ease-in-out infinite;
  }
  
  .pulse-glow {
    animation: pulse-glow 4s ease-in-out infinite;
  }
  
  .spin-slow {
    animation: spin-slow 20s linear infinite;
  }
  
  .slide-up-down {
    animation: slide-up-down 3s ease-in-out infinite;
  }
  
  .fade-in-out {
    animation: fade-in-out 5s ease-in-out infinite;
  }
  
  .drift {
    animation: drift 12s ease-in-out infinite;
  }
  
  .leaf-float {
    animation: leaf-float 5s ease-in-out infinite;
  }
  
  .leaf-sway {
    animation: leaf-sway 4s ease-in-out infinite;
  }
  
  .leaf-bounce {
    animation: leaf-bounce 3s ease-in-out infinite;
  }
  
  .leaf-glow {
    animation: leaf-glow 6s ease-in-out infinite;
  }
  
  .leaf-rotate {
    animation: leaf-rotate 10s linear infinite;
  }
  
  .delay-1 {
    animation-delay: 0.5s;
  }
  
  .delay-2 {
    animation-delay: 1s;
  }
  
  .delay-3 {
    animation-delay: 1.5s;
  }
  
  .delay-4 {
    animation-delay: 2s;
  }
</style>