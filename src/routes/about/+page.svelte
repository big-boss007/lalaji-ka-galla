<script>
  const year = new Date().getFullYear();
</script>

<svelte:head>
  <title>About - Lalaji Ka Galla</title>
  <meta name="description" content="Learn more about Lalaji Ka Galla - your simple pocket digital ledger for cash management." />
</svelte:head>

<div class="cover">
  <p class="name" lang="hi">लालाजी का गल्ला</p>
  <p class="sub">Lalaji Ka Galla · pocket bahi-khata</p>
</div>

<div class="facts">
  <div class="row-line"><span>Works offline</span><span class="jama">✓</span></div>
  <div class="row-line"><span>Data stays on this phone</span><span class="jama">✓</span></div>
  <div class="row-line"><span>Export to Excel</span><span class="jama">✓</span></div>
  <div class="row-line"><span>Counts ₹500, ₹200, ₹100 notes</span><span class="jama">✓</span></div>
</div>

<div class="about">

  <section id="introduction">
    <h3>Your Pocket Digital Ledger</h3>
    <p>
      Lalaji Ka Galla is a straightforward and intuitive digital ledger designed for small business owners, shopkeepers, and individuals in India who want a simple way to track their daily cash transactions. Inspired by the traditional "bahi-khata," it brings ease and clarity to your financial record-keeping, right on your mobile device. Manage your income and expenses, understand your cash flow, and even get a detailed breakdown of your cash denominations – all offline, with your data stored securely on your device.
    </p>
  </section>

  <section id="who-is-it-for">
    <h3>Who Is It For?</h3>
    <ul>
      <li>Small Shopkeepers & Kirana Store Owners: Easily track daily sales, purchases, and cash-in-hand.</li>
      <li>Street Vendors & Service Providers: Manage earnings and expenses on the go.</li>
      <li>Home-Based Businesses: Keep a clear record of income and operational costs.</li>
      <li>Individuals Managing Household Cash: Track personal cash flow and understand spending habits.</li>
      <li>Anyone who prefers a simple, offline, and secure way to manage their cash without complex accounting software.</li>
    </ul>
  </section>

  <section id="problems-solved">
    <h3>Key Problems Solved</h3>
    <ul>
      <li>Eliminates Manual Errors: Say goodbye to calculation mistakes and hard-to-read handwritten ledgers.</li>
      <li>Provides Instant Clarity: Know your current balance and transaction history at a glance.</li>
      <li>Saves Time: Quick transaction entry and automatic balance updates.</li>
      <li>Organizes Your Cash: Understand the composition of your cash with detailed denomination tracking.</li>
      <li>Works Offline: Manage your finances anytime, anywhere, even without an internet connection.</li>
    </ul>
  </section>

  <section id="features">
    <h3>Features & Benefits</h3>
    <ul>
      <li>
        <strong>Effortless Transaction Entry:</strong>
        <em>Quickly add "Credit" (income) and "Debit" (expense) transactions. Intuitive interface designed for speed and simplicity. Benefit: Spend less time on bookkeeping and more on your business or personal tasks.</em>
      </li>
      <li>
        <strong>Real-time Balance Display:</strong>
        <em>See your current cash balance updated instantly with every transaction. Benefit: Always know your exact financial standing.</em>
      </li>
      <li>
        <strong>Detailed Transaction History:</strong>
        <em>View a clear, paginated list of all your transactions. Benefit: Easily review past activity and find specific entries.</em>
      </li>
      <li>
        <strong>Edit & Delete Transactions:</strong>
        <em>Correct mistakes or remove entries with ease. Benefit: Maintain accurate and up-to-date records.</em>
      </li>
      <li>
        <strong>Optional Denomination Tracking:</strong>
        <em>For each transaction, optionally record quantities of ₹500, ₹200, and ₹100 notes with auto-calculation and validation. Benefit: Perfect for cash-heavy businesses to understand cash composition.</em>
      </li>
      <li>
        <strong>Insightful Galla Screen:</strong>
        <em>See the notes in your drawer as gaddi (bundles of 100) and khulla (loose notes), and spot any kami (shortfall). Benefit: Clear picture of your cash structure.</em>
      </li>
      <li>
        <strong>Export to Excel:</strong>
        <em>Download your transaction history, including denominations. Benefit: Useful for backups or sharing.</em>
      </li>
      <li>
        <strong>Indian Rupee Formatting:</strong>
        <em>Amounts displayed in familiar Indian comma style. Benefit: Easy readability.</em>
      </li>
      <li>
        <strong>Progressive Web App (PWA):</strong>
        <em>Installable for an app-like experience with basic offline capabilities. Benefit: Convenient and reliable access.</em>
      </li>
      <li>
        <strong>Bahi-khata Design:</strong>
        <em>A ruled ledger page with the words a shopkeeper already uses: Rokad, Jama, Naam, Galla. Benefit: Familiar from the first tap.</em>
      </li>
      <li>
        <strong>Local Data Storage:</strong>
        <em>All data stored locally on your device. Benefit: Privacy and offline access.</em>
      </li>
    </ul>
  </section>

  <section id="usps">
    <h3>Why Choose Lalaji Ka Galla?</h3>
    <ul>
      <li><strong>Simplicity First:</strong> Designed for users who find traditional accounting software too complex.</li>
      <li><strong>Offline by Default:</strong> Your ledger works perfectly even without internet.</li>
      <li><strong>Tailored for Indian Users:</strong> From the name to INR formatting, built with the Indian context in mind.</li>
      <li><strong>Detailed Cash Denomination Management:</strong> Unique feature for handling physical cash.</li>
      <li><strong>Privacy-Focused:</strong> Your financial data stays on your device.</li>
    </ul>
  </section>

  <p class="gloss colophon">Version 0.0.1 · © {year} Marwari Solutions Inc</p>
</div>

<style>
  .cover {
    margin: -12px -16px 16px -34px;
    padding: 28px 16px 30px;
    text-align: center;
    background: var(--cloth) !important;
    background-image: var(--cloth-texture) !important;
    color: var(--cloth-text);
  }

  .name {
    font-family: var(--font-display);
    font-size: 34px;
    line-height: 1.2;
    margin: 0;
  }

  .sub {
    margin: 4px 0 0;
    font-size: 15px;
  }

  .facts {
    margin-bottom: 20px;
  }

  .about :global(h3) {
    font-size: 20px;
    margin: 22px 0 6px;
  }

  .about :global(p),
  .about :global(li) {
    font-size: 16px;
    line-height: 1.5;
  }

  .about :global(ul) {
    padding-left: 18px;
    margin: 0;
  }

  .about :global(li) {
    margin-bottom: 8px;
  }

  .about :global(em) {
    font-style: normal;
    color: var(--ink-2);
  }

  .colophon {
    margin-top: 24px;
  }
</style>
