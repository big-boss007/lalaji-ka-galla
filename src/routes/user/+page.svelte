<script>
  import { userSession } from '$lib/stores/user.js';
  import { transactions } from '$lib/stores/transactions.js';

  let mobileNumberInput = '';
  let otpInput = '';
  let mobileError = '';
  let otpError = '';
  let feedbackMessage = '';
  let messageIsError = false;
  let syncing = false;

  /**
   * @param {string} message
   * @param {boolean} [isError=false]
   */
  function showFeedback(message, isError = false) {
    feedbackMessage = message;
    messageIsError = isError;
    setTimeout(() => {
      feedbackMessage = '';
      messageIsError = false;
    }, 3000);
  }

  $: mobileDigits = mobileNumberInput.replace(/\D/g, '');
  $: otpDigits = otpInput.replace(/\D/g, '');
  $: canLogin = mobileDigits.length === 10 && otpDigits.length === 4;

  function handleLogin() {
    mobileError = mobileDigits.length === 10 ? '' : 'Enter all 10 digits of your mobile number.';
    otpError = otpDigits.length === 4 ? '' : 'Enter the 4-digit OTP.';
    if (mobileError || otpError) return;

    // Placeholder login: the OTP is the last 4 digits of the number.
    if (otpDigits === mobileDigits.slice(-4)) {
      userSession.login(mobileDigits);
      showFeedback('Logged in.');
      mobileNumberInput = '';
      otpInput = '';
    } else {
      otpError = 'That OTP is not right for this number.';
    }
  }

  function handleLogout() {
    userSession.logout();
    showFeedback('Logged out.');
  }

  async function handleSyncData() {
    if (!$userSession.isLoggedIn) return;
    syncing = true;
    // Preview only: nothing is sent anywhere yet.
    await new Promise((resolve) => setTimeout(resolve, 1200));
    syncing = false;
    showFeedback('Sync preview finished. No data left this phone.');
  }

  /** @param {string} n */
  const formatMobile = (n) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
</script>

<svelte:head>
  <title>Account - Lalaji Ka Galla</title>
</svelte:head>

{#if feedbackMessage}
  <p class={messageIsError ? 'errbox' : 'okline'} role="status">{feedbackMessage}</p>
{/if}

{#if $userSession.isLoggedIn}
  <span class="lbl">Logged in as</span>
  <p class="fig mobile">{formatMobile($userSession.mobileNumber ?? '')}</p>

  <div class="slip">
    <div class="row-line"><span>Entries on this phone</span><span class="fig">{$transactions.length}</span></div>
    <p class="gloss">Sync is a preview: it does not send data anywhere yet. Your entries stay on this phone.</p>
    <button type="button" class="btn btn-primary btn-block" on:click={handleSyncData} disabled={syncing}>
      {syncing ? 'Syncing…' : 'Sync to server (preview)'}
    </button>
  </div>

  <button type="button" class="btn btn-outline btn-block logout" on:click={handleLogout}>Logout</button>
{:else}
  <h2 class="sec">Khata kholein <small>Login</small></h2>
  <p class="gloss intro">Optional. The app works fully without an account.</p>

  <form class="slip" on:submit|preventDefault={handleLogin} novalidate>
    <div class="field">
      <label class="lbl" for="mobile">Mobile number</label>
      <input
        type="tel"
        id="mobile"
        class="amount-input"
        bind:value={mobileNumberInput}
        maxlength="10"
        inputmode="numeric"
        autocomplete="tel-national"
        placeholder="98765 43210"
        aria-invalid={!!mobileError}
        aria-describedby={mobileError ? 'mobile-error' : undefined}
      />
      {#if mobileError}<p class="field-error" id="mobile-error">{mobileError}</p>{/if}
    </div>
    <div class="field">
      <label class="lbl" for="otp">OTP</label>
      <input
        type="text"
        id="otp"
        class="amount-input"
        bind:value={otpInput}
        maxlength="4"
        inputmode="numeric"
        autocomplete="one-time-code"
        placeholder="4 digits"
        aria-invalid={!!otpError}
        aria-describedby={otpError ? 'otp-error' : undefined}
      />
      {#if otpError}<p class="field-error" id="otp-error">{otpError}</p>{/if}
    </div>
    <button type="submit" class="btn btn-primary btn-block" disabled={!canLogin}>Login</button>
  </form>
{/if}

<style>
  .mobile {
    font-size: 26px;
    margin: 0 0 12px;
  }

  .gloss {
    margin: 8px 0 12px;
  }

  .intro {
    margin-top: 6px;
  }

  .logout {
    margin-top: 16px;
  }
</style>
