<script>
  import { userSession } from '$lib/stores/user.js';
  import { transactions } from '$lib/stores/transactions.js'; // For sync
  import { browser } from '$app/environment';

  let mobileNumberInput = '';
  let otpInput = '';
  let formError = '';
  let feedbackMessage = '';
  let messageIsError = false;

  /**
   * Displays a feedback message to the user.
   * @param {string} message - The message to display.
   * @param {boolean} [isError=false] - Whether the message is an error.
   */
  function showFeedback(message, isError = false) {
    feedbackMessage = message;
    messageIsError = isError;
    setTimeout(() => {
      feedbackMessage = '';
      messageIsError = false;
    }, 3000);
  }

  function handleLogin() {
    formError = '';
    if (!/^\d{10}$/.test(mobileNumberInput)) {
      formError = 'Please enter a valid 10-digit mobile number.';
      return;
    }
    if (!/^\d{4}$/.test(otpInput)) {
      formError = 'Please enter a 4-digit OTP.';
      return;
    }

    const expectedOtp = mobileNumberInput.slice(-4);
    if (otpInput === expectedOtp) {
      userSession.login(mobileNumberInput);
      showFeedback('Login successful!');
      mobileNumberInput = ''; // Clear inputs after successful login
      otpInput = '';
      // Data sync is manual, not automatic on login
    } else {
      formError = 'Invalid mobile number or OTP.';
    }
  }

  function handleLogout() {
    userSession.logout();
    showFeedback('You have been logged out.');
  }

  async function handleSyncData() {
    if (!$userSession.isLoggedIn || !$userSession.mobileNumber) {
      showFeedback('You must be logged in to sync data.', true);
      return;
    }
    
    showFeedback('Attempting to sync data...');
    // Mock server push
    console.log(`Attempting to sync ${$transactions.length} transactions for user ${$userSession.mobileNumber} to server.`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000)); 
    
    // Simulate success/failure
    if (Math.random() > 0.1) { // 90% chance of success for mock
      console.log('Data synced successfully (mock).');
      showFeedback('Data synced successfully! (Mock)');
    } else {
      console.error('Data sync failed (mock error).');
      showFeedback('Data sync failed. Please try again. (Mock)', true);
    }
  }
</script>

<svelte:head>
  <title>User Account - Lalaji Ka Galla</title>
</svelte:head>

<div class="screen-title-container">
  <h1>User Account</h1>
</div>

<div class="user-page-container card">
  {#if feedbackMessage}
    <div class="feedback-message" class:error={messageIsError}>
      {feedbackMessage}
    </div>
  {/if}

  {#if $userSession.isLoggedIn}
    <div class="logged-in-view">
      <p>Logged in as: <strong>+91 {$userSession.mobileNumber}</strong></p>
      <p class="info-text">Your data is currently stored locally on this device. Use the sync option to back it up (simulated).</p>
      <button class="btn btn-sync" on:click={handleSyncData}>Sync Data to Server</button>
      <button class="btn btn-logout" on:click={handleLogout}>Logout</button>
    </div>
  {:else}
    <form on:submit|preventDefault={handleLogin} class="login-form">
      <h3>Login</h3>
      <!-- <p class="otp-instruction">Enter the last 4 digits of your mobile number as OTP.</p> Removed -->
      {#if formError}
        <p class="error-message">{formError}</p>
      {/if}
      <div class="form-group">
        <label for="mobile">Mobile Number (10 digits)</label>
        <input type="text" id="mobile" bind:value={mobileNumberInput} required maxlength="10" inputmode="numeric" placeholder="e.g., 9876543210" />
      </div>
      <div class="form-group">
        <label for="otp">OTP (4 digits)</label>
        <input type="text" id="otp" bind:value={otpInput} required maxlength="4" inputmode="numeric" placeholder="Last 4 digits of mobile" />
      </div>
      <button type="submit" class="btn btn-login">Login</button>
    </form>
  {/if}
</div>

<style>
  .screen-title-container {
    text-align: center; 
    margin-top: 20px;
    margin-bottom: 20px; 
  }
  .screen-title-container h1 {
    font-size: 2rem; 
    color: #1c1c1e;
    margin: 0; 
    font-weight: 700;
  }
  .user-page-container {
    padding: 20px;
    max-width: 450px;
    margin: 0 auto;
  }
  .login-form h3, .logged-in-view p:first-child {
    text-align: center;
    font-size: 1.4rem;
    color: #1c1c1e;
    margin-bottom: 15px;
  }
  .otp-instruction {
    font-size: 0.85rem;
    color: #666;
    text-align: center;
    margin-bottom: 15px;
  }
  /* Ensure .form-group input specifically picks up global styles if needed, or add specific styling here if global isn't enough */
  /* For now, relying on type="text" to match global app.css styles for input[type="text"] */
  .form-group {
    margin-bottom: 15px;
  }
  .form-group label {
    display: block;
    margin-bottom: 5px;
    font-weight: 500;
  }
  .form-group input {
    width: 100%;
    /* Inherits from app.css */
  }
  .btn-login, .btn-sync, .btn-logout {
    width: 100%;
    margin-top: 10px;
  }
  .btn-logout {
    background-color: #8e8e93; /* iOS medium gray */
    margin-top: 20px;
  }
  .btn-logout:hover {
    background-color: #787880;
  }
  .logged-in-view p {
    text-align: center;
    font-size: 1rem;
    color: #333;
    margin-bottom: 10px;
  }
  .logged-in-view .info-text {
    font-size: 0.9rem;
    color: #555;
    margin-bottom: 20px;
  }
  .error-message {
    color: #ff3b30; 
    margin-bottom: 15px;
    font-size: 0.9rem;
    text-align: center;
    padding: 8px;
    background-color: rgba(255, 59, 48, 0.1);
    border-radius: 8px;
  }
  .feedback-message {
    padding: 10px 15px;
    margin-bottom: 20px;
    border-radius: 4px;
    text-align: center;
    font-weight: 500;
    background-color: #e6f9e6;
    color: #006400;
    border: 1px solid #c3e6cb;
  }
  .feedback-message.error {
    background-color: #f8d7da;
    color: #721c24;
    border: 1px solid #f5c6cb;
  }
</style>
