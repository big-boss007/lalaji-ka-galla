<script>
  import Parchi from './Parchi.svelte';

  export let progress = 0;
  export let fileName = '';
</script>

<Parchi title="Adding entries…" closable={false}>
  {#if fileName}<span class="lbl">{fileName}</span>{/if}
  <div class="ink" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress} aria-label="Import progress">
    <i style="width: {progress}%"></i>
  </div>
  <div class="status"><span>Writing to your khata</span><span class="fig">{progress}%</span></div>
</Parchi>

<style>
  .ink {
    position: relative;
    height: 3px;
    background: var(--rule);
    margin: 18px 0 8px;
  }

  .ink i {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    background: var(--ink);
    transition: width 0.15s linear;
  }

  .status {
    display: flex;
    justify-content: space-between;
    font-size: 15px;
  }

  .status .fig {
    font-size: 18px;
  }
</style>
