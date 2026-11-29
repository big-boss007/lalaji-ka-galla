<script>
  import BalanceDisplay from '$lib/components/BalanceDisplay.svelte';
  import TransactionForm from '$lib/components/TransactionForm.svelte';
  import TrackerSection from '$lib/components/TrackerSection.svelte';
</script>

<svelte:head>
  <title>Rokad - Lalaji Ka Galla</title>
  <meta name="description" content="Lalaji Ka Galla: a pocket bahi-khata for tracking daily cash in rupees." />
</svelte:head>

<BalanceDisplay />
<TransactionForm />
<TrackerSection />
