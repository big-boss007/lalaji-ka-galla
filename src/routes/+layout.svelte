<script>
  import '@fontsource/hind/400.css';
  import '@fontsource/hind/500.css';
  import '@fontsource/hind/600.css';
  import '@fontsource/tiro-devanagari-hindi/400.css';
  import '../app.css';
  import Navbar from '$lib/components/Navbar.svelte';
</script>

<svelte:head>
  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="#a81d23" />
</svelte:head>

<div class="app-shell">
  <Navbar />
  <main class="ledger">
    <slot />
  </main>
</div>

<style>
  .app-shell {
    max-width: 600px;
    margin: 0 auto;
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    background: var(--paper);
  }

  main {
    flex: 1;
    padding-bottom: calc(var(--tabbar-height) + env(safe-area-inset-bottom, 0px) + 24px);
  }

  @media (min-width: 601px) {
    .app-shell {
      box-shadow: 0 0 0 1px var(--rule), 0 10px 40px rgba(59, 36, 20, 0.12);
    }

    :global(body) {
      background: #e9dcbd;
    }
  }
</style>
