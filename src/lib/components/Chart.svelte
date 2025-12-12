<script>
<script lang="ts">
  // @ts-nocheck
  import { onMount } from 'svelte';

  export let data: Record<string, number> = {};
  export let type: 'pie' | 'bar' = 'pie';
  export let title = '';
  export let colors: string[] = [];

  let canvas: HTMLCanvasElement;
  let chart: any;

  // Default colors if none provided
  const defaultColors = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
    '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
    '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef'
  ];

  $: chartData = Object.entries(data);
  $: chartColors = colors.length > 0 ? colors : defaultColors.slice(0, chartData.length);

  onMount(async () => {
    // Dynamically import Chart.js to avoid SSR issues
    const { Chart, registerables } = await import('chart.js');
    Chart.register(...registerables);

    createChart(Chart);

    return () => {
      if (chart) {
        chart.destroy();
      }
    };
  });

  $: if (chart && chartData) {
    updateChart();
  }

  function createChart(Chart: any) {
    const ctx = canvas.getContext('2d');
    
    chart = new Chart(ctx, {
      type: type === 'pie' ? 'doughnut' : 'bar',
      data: {
        labels: chartData.map(([label]) => label),
        datasets: [{
          data: chartData.map(([, value]) => value),
          backgroundColor: chartColors,
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: !!title,
            text: title,
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          legend: {
            position: type === 'pie' ? 'bottom' : 'top',
            labels: {
              padding: 20,
              usePointStyle: true
            }
          },
          tooltip: {
            callbacks: {
              label: function(context: any) {
                const label = context.label || '';
                const value = context.parsed || context.raw;
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                const percentage = ((value / total) * 100).toFixed(1);
                return `${label}: Rp ${value.toLocaleString('id-ID')} (${percentage}%)`;
              }
            }
          }
        },
        scales: type === 'bar' ? {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value: any) {
                return 'Rp ' + value.toLocaleString('id-ID');
              }
            }
          }
        } : {}
      }
    });
  }

  function updateChart() {
    if (!chart) return;

    chart.data.labels = chartData.map(([label]) => label);
    chart.data.datasets[0].data = chartData.map(([, value]) => value);
    chart.data.datasets[0].backgroundColor = chartColors;
    chart.update();
  }
</script>

<div class="w-full h-full min-h-[300px] relative">
  {#if chartData.length === 0}
    <div class="flex items-center justify-center h-full">
      <p class="text-gray-500 text-center">
        Tidak ada data untuk ditampilkan
      </p>
    </div>
  {:else}
    <canvas bind:this={canvas} class="w-full h-full"></canvas>
  {/if}
</div>