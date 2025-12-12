<script lang="ts">
  import { page } from '$app/stores';

  const navItems = [
    { href: '/', label: 'Dashboard', icon: '📊' },
    { href: '/kategori', label: 'Kategori', icon: '🏷️' },
    { href: '/tabungan', label: 'Tabungan', icon: '💰' },
    { href: '/pengaturan', label: 'Pengaturan', icon: '⚙️' }
  ];

  $: currentPath = $page.url.pathname;
</script>

<nav class="bg-amber-50 shadow-sm border-b border-amber-200 backdrop-blur-sm bg-opacity-95">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex justify-between h-16">
      <div class="flex">
        <!-- Logo -->
        <div class="flex-shrink-0 flex items-center">
          <h1 class="text-xl font-bold text-finance-primary">
            🏠 MoneyNest
          </h1>
        </div>

        <!-- Navigation Links -->
        <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
          {#each navItems as item}
            <a
              href={item.href}
              class="inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors duration-200"
              class:border-finance-primary={currentPath === item.href}
              class:text-finance-primary={currentPath === item.href}
              class:border-b-2={currentPath === item.href}
              class:border-transparent={currentPath !== item.href}
              class:text-gray-500={currentPath !== item.href}
              class:hover:text-gray-700={currentPath !== item.href}
              class:hover:border-gray-300={currentPath !== item.href}
            >
              <span class="mr-2">{item.icon}</span>
              {item.label}
            </a>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <!-- Mobile menu -->
  <div class="sm:hidden">
    <div class="pt-2 pb-3 space-y-1">
      {#each navItems as item}
        <a
          href={item.href}
          class="block pl-3 pr-4 py-2 text-base font-medium transition-colors duration-200"
          class:bg-finance-primary={currentPath === item.href}
          class:text-white={currentPath === item.href}
          class:text-gray-600={currentPath !== item.href}
          class:hover:bg-gray-50={currentPath !== item.href}
          class:hover:text-gray-800={currentPath !== item.href}
        >
          <span class="mr-2">{item.icon}</span>
          {item.label}
        </a>
      {/each}
    </div>
  </div>
</nav>