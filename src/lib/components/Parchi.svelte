<script>
  import { createEventDispatcher, onMount } from 'svelte';

  /** Heading of the slip. */
  export let title;
  /** Whether Cancel/Escape/backdrop can close it (false while importing). */
  export let closable = true;
  /** Label for the close link in the heading. */
  export let closeLabel = 'Cancel';

  const dispatch = createEventDispatcher();
  const titleId = `parchi-${Math.random().toString(36).slice(2, 8)}`;
  /** @type {HTMLDivElement} */
  let slip;

  function close() {
    if (closable) dispatch('close');
  }

  /** @param {KeyboardEvent} e */
  function onKeydown(e) {
    if (e.key === 'Escape') close();
  }

  onMount(() => {
    const previous = /** @type {HTMLElement | null} */ (document.activeElement);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    slip?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  });
</script>

<svelte:window on:keydown={onKeydown} />

<div class="backdrop" on:click={close} role="presentation"></div>
<div class="parchi" role="dialog" aria-modal="true" aria-labelledby={titleId} tabindex="-1" bind:this={slip}>
  <div class="body">
    <div class="head">
      <h2 id={titleId}>{title}</h2>
      {#if closable}
        <button type="button" class="btn-text" on:click={close}>{closeLabel}</button>
      {/if}
    </div>
    <slot />
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 950;
    background: rgba(43, 24, 12, 0.45);
  }

  .parchi {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 960;
    max-width: 580px;
    margin: 0 auto;
    background: var(--slip);
    border-radius: 2px 2px 0 0;
    box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.25);
    outline: none;
    animation: rise 0.2s ease-out;
  }

  .body {
    max-height: calc(100dvh - 48px);
    overflow-y: auto;
    padding: 18px 18px calc(env(safe-area-inset-bottom, 0px) + 20px);
  }

  /* torn top edge */
  .parchi::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: -7px;
    height: 8px;
    background: radial-gradient(circle at 5px 8px, var(--slip) 5px, transparent 5.5px) 0 0 / 10px 8px repeat-x;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 10px;
  }

  h2 {
    font-size: 22px;
    margin: 0;
  }

  @keyframes rise {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
  }
</style>
