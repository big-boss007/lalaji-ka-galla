<script>
  /** Heading for the empty state, in the shopkeeper's words. */
  export let title;
  /** 'book' (an open bahi) or 'drawer' (an empty galla). */
  export let picture = 'book';
</script>

<div class="empty">
  {#if picture === 'drawer'}
    <svg width="120" height="60" viewBox="0 0 120 60" aria-hidden="true">
      <rect x="4" y="10" width="112" height="44" rx="6" fill="#2b2f36" />
      <rect x="10" y="16" width="31" height="32" rx="3" fill="#1b1e23" />
      <rect x="45" y="16" width="31" height="32" rx="3" fill="#1b1e23" />
      <rect x="80" y="16" width="31" height="32" rx="3" fill="#1b1e23" />
      <rect x="52" y="2" width="16" height="6" rx="2" fill="#7d5a3c" />
    </svg>
  {:else}
    <svg width="90" height="54" viewBox="0 0 90 54" aria-hidden="true">
      <rect x="4" y="4" width="82" height="46" rx="3" fill="#a81d23" />
      <rect x="10" y="8" width="70" height="38" fill="#fbf3df" />
      <path d="M45 8v38" stroke="#c0392b" />
      <path d="M16 18h22M16 26h18M52 18h22M52 26h16" stroke="#dcc9a0" stroke-width="2" />
    </svg>
  {/if}
  <span class="fig">{title}</span>
  <p><slot /></p>
</div>
