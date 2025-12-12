<script lang="ts">
  import '../app.css';
  import Navigation from '$lib/components/Navigation.svelte';
  import { onMount } from 'svelte';
  import { transactions, categories, financialTargets } from '$lib/stores';

  // Initialize stores from localStorage on mount
  onMount(() => {
    transactions.init();
    categories.init();
    financialTargets.init();
  });
</script>

<div class="min-h-screen relative overflow-hidden" style="background: linear-gradient(135deg, #f5e6d3 0%, #e6d2b8 30%, #d4c5a9 70%, #c8b99c 100%);">
  <!-- Animated Background Elements -->
  <div class="absolute inset-0 pointer-events-none">
    <!-- Floating Circles -->
    <div class="bg-shape top-20 left-10 w-32 h-32 bg-amber-200/20 rounded-full float-1"></div>
    <div class="bg-shape top-40 right-20 w-24 h-24 bg-orange-200/30 rounded-full float-2"></div>
    <div class="bg-shape bottom-32 left-1/4 w-40 h-40 bg-yellow-200/15 rounded-full pulse-glow"></div>
    <div class="bg-shape top-1/3 right-1/3 w-20 h-20 bg-amber-300/25 rounded-full float-1"></div>
    
    <!-- Floating Squares -->
    <div class="bg-shape top-60 left-1/2 w-16 h-16 bg-orange-300/20 rotate-45 spin-slow"></div>
    <div class="bg-shape bottom-40 right-10 w-12 h-12 bg-amber-400/30 rotate-12 float-2"></div>
    <div class="bg-shape top-10 right-1/2 w-20 h-20 bg-yellow-300/20 rounded-lg slide-up-down"></div>
    
    <!-- Floating Triangles -->
    <div class="bg-shape bottom-20 left-1/3 w-0 h-0 border-l-[20px] border-r-[20px] border-b-[35px] border-l-transparent border-r-transparent border-b-amber-300/25 float-1"></div>
    <div class="bg-shape top-1/2 left-20 w-0 h-0 border-l-[15px] border-r-[15px] border-b-[25px] border-l-transparent border-r-transparent border-b-orange-400/30 float-2"></div>
    
    <!-- Money-themed Icons -->
    <div class="bg-shape top-1/4 left-3/4 text-4xl opacity-20 drift">💰</div>
    <div class="bg-shape bottom-1/3 right-1/4 text-3xl opacity-15 fade-in-out">📊</div>
    <div class="bg-shape top-3/4 left-1/2 text-2xl opacity-25 float-1">💳</div>
    <div class="bg-shape top-10 left-1/3 text-3xl opacity-20 pulse-glow">💎</div>
    
    <!-- Natural Leaf Elements -->
    <div class="bg-shape top-1/6 right-1/6 text-2xl opacity-30 leaf-float">🍃</div>
    <div class="bg-shape bottom-1/4 left-1/6 text-xl opacity-25 leaf-sway delay-2">🌿</div>
    <div class="bg-shape top-2/3 right-1/3 text-lg opacity-35 leaf-bounce delay-1">🍁</div>
    <div class="bg-shape bottom-1/6 right-1/5 text-2xl opacity-20 leaf-glow">🍂</div>
    <div class="bg-shape top-1/2 left-1/5 text-xl opacity-30 leaf-rotate">🍃</div>
    <div class="bg-shape top-1/5 right-2/3 text-lg opacity-25 leaf-sway delay-3">🌿</div>
    <div class="bg-shape bottom-2/3 left-2/3 text-2xl opacity-20 leaf-float delay-4">🍁</div>
    <div class="bg-shape top-4/5 right-1/2 text-xl opacity-35 leaf-bounce delay-2">🍂</div>
    
    <!-- Gradient Orbs -->
    <div class="bg-shape top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-200/10 to-orange-200/10 rounded-full blur-3xl float-1"></div>
    <div class="bg-shape bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-200/10 to-amber-300/10 rounded-full blur-2xl float-2"></div>
    <div class="bg-shape top-1/2 left-1/2 w-60 h-60 bg-gradient-to-r from-orange-100/15 to-amber-200/15 rounded-full blur-xl pulse-glow"></div>
    
    <!-- Additional decorative elements -->
    <div class="bg-shape top-16 right-1/3 w-8 h-8 bg-amber-500/20 rounded-full fade-in-out"></div>
    <div class="bg-shape bottom-16 left-1/4 w-6 h-6 bg-orange-500/25 rounded-full float-1"></div>
    <div class="bg-shape top-2/3 right-1/4 w-10 h-10 bg-yellow-500/20 rounded-full slide-up-down"></div>
  </div>
  
  <!-- Main Content -->
  <div class="relative z-10">
    <Navigation />
    <main class="w-full py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0 w-full">
        <slot />
      </div>
    </main>
  </div>
</div>