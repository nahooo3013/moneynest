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

<div class="min-h-screen relative overflow-hidden" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);">
  <!-- Animated Background Elements -->
  <div class="absolute inset-0 pointer-events-none">
    <!-- Floating Circles (Glowing Orbs) -->
    <div class="bg-shape top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full float-1 blur-xl"></div>
    <div class="bg-shape top-40 right-20 w-24 h-24 bg-indigo-500/10 rounded-full float-2 blur-lg"></div>
    <div class="bg-shape bottom-32 left-1/4 w-40 h-40 bg-sky-500/5 rounded-full pulse-glow blur-2xl"></div>
    <div class="bg-shape top-1/3 right-1/3 w-20 h-20 bg-cyan-500/10 rounded-full float-1 blur-lg"></div>
    
    <!-- Floating Squares (Glassy geometric shapes) -->
    <div class="bg-shape top-60 left-1/2 w-16 h-16 bg-blue-400/5 rotate-45 spin-slow border border-white/5 backdrop-blur-sm"></div>
    <div class="bg-shape bottom-40 right-10 w-12 h-12 bg-indigo-400/10 rotate-12 float-2 border border-white/5"></div>
    <div class="bg-shape top-10 right-1/2 w-20 h-20 bg-sky-400/5 rounded-lg slide-up-down border border-white/5"></div>
    
    <!-- Floating Triangles -->
    <div class="bg-shape bottom-20 left-1/3 w-0 h-0 border-l-[20px] border-r-[20px] border-b-[35px] border-l-transparent border-r-transparent border-b-cyan-500/10 float-1"></div>
    <div class="bg-shape top-1/2 left-20 w-0 h-0 border-l-[15px] border-r-[15px] border-b-[25px] border-l-transparent border-r-transparent border-b-blue-500/10 float-2"></div>
    
    <!-- Money-themed Icons (Subtle white/glow) -->
    <div class="bg-shape top-1/4 left-3/4 text-4xl text-white opacity-5 drift">💰</div>
    <div class="bg-shape bottom-1/3 right-1/4 text-3xl text-white opacity-5 fade-in-out">📊</div>
    <div class="bg-shape top-3/4 left-1/2 text-2xl text-white opacity-5 float-1">💳</div>
    <div class="bg-shape top-10 left-1/3 text-3xl text-white opacity-10 pulse-glow">💎</div>
    
    <!-- Natural Leaf Elements (Very subtle, ghostly) -->
    <div class="bg-shape top-1/6 right-1/6 text-2xl text-blue-200 opacity-10 leaf-float">🍃</div>
    <div class="bg-shape bottom-1/4 left-1/6 text-xl text-cyan-200 opacity-5 leaf-sway delay-2">🌿</div>
    <div class="bg-shape top-2/3 right-1/3 text-lg text-indigo-200 opacity-10 leaf-bounce delay-1">🍁</div>
    <div class="bg-shape bottom-1/6 right-1/5 text-2xl text-sky-200 opacity-5 leaf-glow">🍂</div>
    
    <!-- Gradient Orbs (Atmospheric lighting) -->
    <div class="bg-shape top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-900/20 to-indigo-900/20 rounded-full blur-3xl float-1"></div>
    <div class="bg-shape bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-slate-800/20 to-blue-900/20 rounded-full blur-2xl float-2"></div>
    <div class="bg-shape top-1/2 left-1/2 w-60 h-60 bg-gradient-to-r from-cyan-900/10 to-blue-900/10 rounded-full blur-xl pulse-glow"></div>
    
    <!-- Star-like dots -->
    <div class="bg-shape top-16 right-1/3 w-1 h-1 bg-white/40 rounded-full fade-in-out"></div>
    <div class="bg-shape bottom-16 left-1/4 w-1 h-1 bg-white/30 rounded-full float-1"></div>
    <div class="bg-shape top-2/3 right-1/4 w-2 h-2 bg-blue-400/20 rounded-full slide-up-down"></div>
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