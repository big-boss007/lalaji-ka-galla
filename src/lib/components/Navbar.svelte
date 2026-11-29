<script>
  import { page } from '$app/stores';
  import { formatDisplayDate } from '$lib/utils/formatDate.js';

  /** Screens used every day get a tab; the rest live under More. */
  const TABS = [
    { href: '/', label: 'Rokad', sub: 'Home' },
    { href: '/galla', label: 'Galla', sub: 'Drawer' },
    { href: '/month', label: 'Mahina', sub: 'Month' },
    { href: '/modify-entries', label: 'Khata', sub: 'Entries' }
  ];

  const MORE = [
    { href: '/user', label: 'Account' },
    { href: '/diagnostics', label: 'Diagnostics' },
    { href: '/about', label: 'About' }
  ];

  /**
   * Header title per route: Devanagari, then the Latin name.
   * @type {Record<string, [string | null, string]>}
   */
  const TITLES = {
    '/': ['रोकड़', 'Rokad'],
    '/galla': ['गल्ला', 'Galla'],
    '/month': ['महीना', 'Mahina'],
    '/modify-entries': ['खाता', 'Khata'],
    '/user': [null, 'Account'],
    '/diagnostics': [null, 'Diagnostics'],
    '/about': [null, 'About']
  };

  let moreOpen = false;

  $: path = $page.url.pathname;
  /** @type {[string | null, string]} */
  $: title = TITLES[path] ?? [null, 'Lalaji Ka Galla'];
  $: onMoreScreen = MORE.some((m) => m.href === path);
  $: path, (moreOpen = false); // close the sheet on navigation

  const today = formatDisplayDate(new Date());
  const year = new Date().getFullYear();

  /** @param {KeyboardEvent} e */
  function onKeydown(e) {
    if (e.key === 'Escape') moreOpen = false;
  }
</script>

<svelte:window on:keydown={onKeydown} />

<header class="cloth-header">
  <a href="/" class="title" aria-label="Lalaji Ka Galla, home">
    {#if title[0]}<span lang="hi">{title[0]}</span>{' · '}{/if}{title[1]}
  </a>
  <span class="meta">{today}</span>
</header>

<nav class="tabbar" aria-label="Main">
  {#each TABS as tab (tab.href)}
    <a href={tab.href} class:active={path === tab.href && !moreOpen} aria-current={path === tab.href ? 'page' : undefined}>
      {tab.label}<small>{tab.sub}</small>
    </a>
  {/each}
  <button
    type="button"
    class:active={onMoreScreen || moreOpen}
    aria-expanded={moreOpen}
    aria-controls="more-sheet"
    on:click={() => (moreOpen = !moreOpen)}
  >
    More<small>⋯</small>
  </button>
</nav>

{#if moreOpen}
  <div class="sheet-backdrop" on:click={() => (moreOpen = false)} role="presentation"></div>
  <div class="more-sheet" id="more-sheet" role="dialog" aria-label="More">
    {#each MORE as item (item.href)}
      <a href={item.href} aria-current={path === item.href ? 'page' : undefined}>{item.label}<span aria-hidden="true">›</span></a>
    {/each}
    <p>© {year} Marwari Solutions Inc · Data stays on this phone</p>
  </div>
{/if}

<style>
  .cloth-header {
    position: sticky;
    top: 0;
    z-index: 800;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    padding: calc(env(safe-area-inset-top, 0px) + 14px) 18px 12px;
    background: var(--cloth);
    background-image: var(--cloth-texture);
    color: var(--cloth-text);
  }

  .title {
    font-family: var(--font-display);
    font-size: 24px;
    line-height: 1.15;
    color: var(--cloth-text);
  }

  .meta {
    font-size: 14px;
    opacity: 0.85;
    white-space: nowrap;
  }

  .tabbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 850;
    max-width: 600px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 2px;
    padding: 6px 6px calc(env(safe-area-inset-bottom, 0px) + 8px);
    background: var(--cloth-dark);
    color: #f6d6b0;
  }

  .tabbar a,
  .tabbar button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 48px;
    padding: 4px 0;
    border: 0;
    border-radius: 8px;
    background: none;
    color: inherit;
    font-size: 15px;
    line-height: 1.15;
  }

  .tabbar small {
    font-size: 11px;
    opacity: 0.75;
  }

  .tabbar .active {
    background: var(--cloth-text);
    color: var(--cloth-dark);
    font-weight: 600;
  }

  .sheet-backdrop {
    position: fixed;
    inset: 0;
    z-index: 840;
    background: rgba(43, 24, 12, 0.45);
  }

  .more-sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: calc(var(--tabbar-height) + env(safe-area-inset-bottom, 0px));
    z-index: 845;
    max-width: 600px;
    margin: 0 auto;
    padding: 10px 20px 16px;
    border-radius: 16px 16px 0 0;
    background: var(--cloth);
    background-image: var(--cloth-texture);
    color: var(--cloth-text);
  }

  .more-sheet a {
    display: flex;
    justify-content: space-between;
    padding: 14px 0;
    font-size: 17px;
    color: var(--cloth-text);
    border-bottom: 1px solid rgba(251, 231, 198, 0.25);
  }

  .more-sheet a[aria-current='page'] {
    font-weight: 600;
  }

  .more-sheet p {
    font-size: 13px;
    opacity: 0.8;
    margin: 12px 0 0;
  }
</style>
