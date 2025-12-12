<script lang="ts">
  import { onMount } from 'svelte';
  import { transactions, categories, financialTargets } from '$lib/stores';
  import { formatCurrency } from '$lib/utils';

  export let monthlyData = [];

  let savingsSummary = [];
  let isLoading = true;
  let editingMonth = null;
  let customMonthNames = {};
  let allMonths = [];
  let currentYear = new Date().getFullYear();

  // Generate all 12 months of the current year
  function generateAllMonths() {
    const months = [];
    
    // Generate all 12 months from January to December
    for (let i = 0; i < 12; i++) {
      const monthStr = `${currentYear}-${String(i + 1).padStart(2, '0')}`; // YYYY-MM
      months.push(monthStr);
    }
    
    allMonths = months;
  }

  // Load custom month names from localStorage on component mount
  onMount(() => {
    if (typeof window !== 'undefined') {
      const storedCustomNames = localStorage.getItem('customMonthNames');
      if (storedCustomNames) {
        customMonthNames = JSON.parse(storedCustomNames);
      }
    }
    generateAllMonths();
    calculateSavingsSummary();
  });

  // Save custom month names to localStorage
  function saveCustomMonthNames() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('customMonthNames', JSON.stringify(customMonthNames));
    }
  }

  // Start editing a month's name
  function startEditingMonth(month) {
    editingMonth = month;
  }

  // Save the edited month name
  function saveMonthName(month, newName) {
    customMonthNames[month] = newName;
    saveCustomMonthNames();
    editingMonth = null;
  }

  // Cancel editing
  function cancelEditing() {
    editingMonth = null;
  }

  // Get display name for a month (custom or default)
  function getMonthDisplayName(month) {
    return customMonthNames[month] || new Date(month + '-01').toLocaleDateString('id-ID', { month: 'long' });
  }

  // Calculate savings summary for each month with cumulative totals
  function calculateSavingsSummary() {
    // Create a map of transactions by month for easier access
    const transactionsByMonth = {};
    $transactions.forEach(transaction => {
      const month = transaction.date.substring(0, 7); // YYYY-MM
      if (!transactionsByMonth[month]) {
        transactionsByMonth[month] = [];
      }
      transactionsByMonth[month].push(transaction);
    });

    // Generate summary for all 12 months with cumulative totals
    let cumulativeTotal = 0;
    savingsSummary = allMonths.map((month, index) => {
      const monthTransactions = transactionsByMonth[month] || [];
      
      // Find savings targets
      const activeSavingsTargets = $financialTargets.filter(t => t.type === 'savings' && t.active);
      
      // Calculate total savings for the month
      const savingsCategory = $categories.find(c => c.name === 'Tabungan');
      let totalSavings = 0;
      
      if (savingsCategory) {
        totalSavings = monthTransactions
          .filter(t => t.type === 'income' && t.category === savingsCategory.id)
          .reduce((sum, t) => sum + t.amount, 0);
      }
      
      // Add to cumulative total
      cumulativeTotal += totalSavings;
      
      // Calculate progress for each target
      const targetProgress = activeSavingsTargets.map(target => {
        const targetCategory = target.category ? $categories.find(c => c.id === target.category) : null;
        
        let totalSaved = 0;
        
        if (targetCategory) {
          totalSaved = monthTransactions
            .filter(t => t.type === 'income' && t.category === targetCategory.id)
            .reduce((sum, t) => sum + t.amount, 0);
        } else if (savingsCategory) {
          totalSaved = monthTransactions
            .filter(t => t.type === 'income' && t.category === savingsCategory.id)
            .reduce((sum, t) => sum + t.amount, 0);
        }
        
        const progressPercentage = target.amount > 0 ? Math.min(100, (totalSaved / target.amount) * 100) : 0;
        const remaining = Math.max(0, target.amount - totalSaved);
        const isAchieved = progressPercentage >= 100;
        
        return {
          ...target,
          categoryName: targetCategory ? targetCategory.name : 'Tabungan Umum',
          totalSaved,
          progressPercentage,
          remaining,
          isAchieved
        };
      });
      
      return {
        month,
        totalSavings,
        cumulativeTotal,
        targetProgress
      };
    });
    
    isLoading = false;
  }

  // Handle keydown events for editing
  function handleKeydown(event, month) {
    if (event.key === 'Enter') {
      saveMonthName(month, event.target.value);
    } else if (event.key === 'Escape') {
      cancelEditing();
    }
  }

  // Recalculate when transactions or targets change
  $: {
    if ($transactions && $financialTargets && $categories) {
      calculateSavingsSummary();
    }
  }
</script>

<div class="card relative overflow-hidden bg-gradient-to-br from-finance-primary via-finance-secondary to-finance-dark border border-finance-primary/70 shadow-lg rounded-xl">
  <!-- Enhanced decorative elements with finance-themed colors -->
  <div class="absolute inset-0 pointer-events-none">
    <!-- Subtle gradient overlay -->
    <div class="absolute inset-0 bg-gradient-to-tr from-finance-primary/40 to-finance-secondary/30"></div>
    
    <!-- Decorative corner elements with finance-themed colors -->
    <div class="absolute top-4 left-4 text-2xl text-finance-accent opacity-30 leaf-float">💰</div>
    <div class="absolute top-6 right-6 text-xl text-finance-accent opacity-25 leaf-sway delay-1">📊</div>
    <div class="absolute bottom-6 left-6 text-xl text-finance-light opacity-25 leaf-bounce delay-2">💳</div>
    <div class="absolute bottom-4 right-4 text-2xl text-finance-accent opacity-30 leaf-glow">💎</div>
    
    <!-- Additional decorative elements for depth -->
    <div class="absolute top-1/3 left-8 text-lg text-finance-accent opacity-20 leaf-rotate">💰</div>
    <div class="absolute top-2/3 right-10 text-lg text-finance-light opacity-20 leaf-float delay-3">📊</div>
    <div class="absolute top-1/4 right-12 text-sm text-finance-accent opacity-15 leaf-sway">💳</div>
    <div class="absolute bottom-1/3 left-10 text-sm text-finance-light opacity-15 leaf-bounce delay-4">💎</div>
  </div>
  
  <div class="relative z-10">
    <h3 class="text-xl font-bold mb-6 text-white flex items-center justify-center drop-shadow-md">
      <span class="mr-2">📊</span> Rekapan Tabungan Bulanan {currentYear}
    </h3>
    
    {#if isLoading}
      <div class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-finance-accent"></div>
        <p class="mt-4 text-white font-medium drop-shadow-md">Memuat data...</p>
      </div>
    {:else}
      <div class="overflow-x-auto">
        <table class="min-w-full bg-white/10 backdrop-blur-sm rounded-lg overflow-hidden border border-finance-primary/60">
          <thead>
            <tr class="bg-finance-primary/80 text-white">
              <th class="py-3 px-4 text-left font-semibold">Bulan</th>
              <th class="py-3 px-4 text-left font-semibold">Tabungan Bulan Ini</th>
              <th class="py-3 px-4 text-left font-semibold">Total Kumulatif</th>
              <th class="py-3 px-4 text-left font-semibold">Target</th>
              <th class="py-3 px-4 text-left font-semibold">Progres</th>
              <th class="py-3 px-4 text-left font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {#each savingsSummary as summary, i}
              <tr class="border-b border-finance-primary/30 hover:bg-finance-primary/20 transition-colors duration-200 {i % 2 === 0 ? 'bg-white/5' : 'bg-white/10'}">
                <td class="py-3 px-4 text-white font-medium">
                  {#if editingMonth === summary.month}
                    <input
                      type="text"
                      value={customMonthNames[summary.month] || new Date(summary.month + '-01').toLocaleDateString('id-ID', { month: 'long' })}
                      on:keydown={(e) => handleKeydown(e, summary.month)}
                      on:blur={() => cancelEditing()}
                      class="font-bold text-white bg-finance-primary/70 border border-finance-accent rounded px-2 py-1 w-full shadow-sm focus:ring-2 focus:ring-finance-accent focus:border-finance-accent outline-none transition-all drop-shadow-md"
                      autofocus
                    />
                  {:else}
                    <div class="flex items-center justify-between">
                      <span>{getMonthDisplayName(summary.month)}</span>
                      <button 
                        on:click={() => startEditingMonth(summary.month)}
                        class="ml-2 text-xs bg-finance-secondary hover:bg-finance-primary text-white rounded-full px-2 py-1 transition-all duration-200 flex items-center shadow-sm"
                        title="Edit nama bulan"
                      >
                        ✏️
                      </button>
                    </div>
                  {/if}
                </td>
                <td class="py-3 px-4 text-white font-bold">{formatCurrency(summary.totalSavings)}</td>
                <td class="py-3 px-4 text-white font-bold bg-finance-accent/20">
                  {formatCurrency(summary.cumulativeTotal)}
                </td>
                <td class="py-3 px-4 text-white">
                  {#if summary.targetProgress.length > 0}
                    {#each summary.targetProgress as target}
                      <div class="mb-1 last:mb-0">
                        <div class="text-sm">{target.categoryName}</div>
                        <div class="text-xs opacity-80">{formatCurrency(target.amount)}</div>
                      </div>
                    {/each}
                  {:else}
                    <div class="text-sm italic">Tidak ada target</div>
                  {/if}
                </td>
                <td class="py-3 px-4">
                  {#if summary.targetProgress.length > 0}
                    {#each summary.targetProgress as target}
                      <div class="mb-2 last:mb-0">
                        <div class="flex justify-between text-xs text-white mb-1">
                          <span>{formatCurrency(target.totalSaved)}</span>
                          <span>{target.progressPercentage.toFixed(1)}%</span>
                        </div>
                        <div class="w-full bg-finance-primary/60 rounded-full h-2 relative overflow-hidden">
                          <div 
                            class="bg-gradient-to-r from-finance-accent to-finance-secondary h-full rounded-full transition-all duration-500 ease-out shadow-sm"
                            style="width: {target.progressPercentage}%"
                          ></div>
                        </div>
                      </div>
                    {/each}
                  {:else}
                    <div class="text-sm text-white italic">-</div>
                  {/if}
                </td>
                <td class="py-3 px-4">
                  {#if summary.targetProgress.length > 0}
                    {#each summary.targetProgress as target}
                      <div class="mb-2 last:mb-0">
                        {#if target.isAchieved}
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/90 text-white">
                            🎉 Tercapai
                          </span>
                        {:else if target.progressPercentage > 0}
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/90 text-white">
                            🏃 Progres
                          </span>
                        {:else}
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-500/90 text-white">
                            ⏳ Belum Mulai
                          </span>
                        {/if}
                      </div>
                    {/each}
                  {:else}
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-500/90 text-white">
                      ⚠️ Tidak Ada Target
                    </span>
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      
      <!-- Summary footer -->
      <div class="mt-6 p-4 bg-finance-primary/40 backdrop-blur-sm rounded-lg border border-finance-primary/60">
        <div class="flex flex-wrap justify-between items-center">
          <div class="text-white mb-2 md:mb-0">
            <span class="font-bold">Total Tabungan Tahun {currentYear}:</span>
            <span class="ml-2 font-bold text-lg">
              {formatCurrency(savingsSummary.length > 0 ? savingsSummary[savingsSummary.length - 1].cumulativeTotal : 0)}
            </span>
          </div>
          <div class="text-white text-sm">
            <span class="inline-flex items-center mr-4">
              <span class="w-3 h-3 rounded-full bg-green-500 mr-1"></span>
              Tercapai
            </span>
            <span class="inline-flex items-center mr-4">
              <span class="w-3 h-3 rounded-full bg-amber-500 mr-1"></span>
              Dalam Progres
            </span>
            <span class="inline-flex items-center">
              <span class="w-3 h-3 rounded-full bg-gray-500 mr-1"></span>
              Belum Mulai
            </span>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  @keyframes leaf-float {
    0% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-10px) rotate(5deg); }
    100% { transform: translateY(0) rotate(0deg); }
  }
  
  @keyframes leaf-sway {
    0% { transform: translateX(0) rotate(0deg); }
    50% { transform: translateX(5px) rotate(3deg); }
    100% { transform: translateX(0) rotate(0deg); }
  }
  
  @keyframes leaf-bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-8px); }
  }
  
  @keyframes leaf-glow {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 0.7; }
  }
  
  @keyframes leaf-rotate {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .leaf-float {
    animation: leaf-float 4s ease-in-out infinite;
  }
  
  .leaf-sway {
    animation: leaf-sway 3s ease-in-out infinite;
  }
  
  .leaf-bounce {
    animation: leaf-bounce 2s ease-in-out infinite;
  }
  
  .leaf-glow {
    animation: leaf-glow 2.5s ease-in-out infinite;
  }
  
  .leaf-rotate {
    animation: leaf-rotate 8s linear infinite;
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
  
  .delay-5 {
    animation-delay: 2.5s;
  }
</style>