<script lang="ts">
  import { onMount } from 'svelte';
  import { transactions, categories, financialTargets } from '$lib/stores';
  import { formatCurrency } from '$lib/utils';
  import MonthlySavingsSummary from '$lib/components/MonthlySavingsSummary.svelte';

  let monthlySavingsData = [];
  
  // Prepare monthly savings data for the summary component in chronological order
  $: {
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
  }
</script>

<svelte:head>
  <title>Rekapan Tabungan - MoneyNest</title>
</svelte:head>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
  <div class="mb-8">
    <h1 class="text-3xl font-bold text-amber-900">📊 Rekapan Tabungan Bulanan</h1>
    <p class="mt-2 text-amber-700">Lihat progres menabung Anda setiap bulan</p>
  </div>
  
  <MonthlySavingsSummary monthlyData={monthlySavingsData} />
</div>