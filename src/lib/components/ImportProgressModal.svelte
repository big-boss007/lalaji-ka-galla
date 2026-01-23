<script>
  export let progress = 0;
</script>

<div class="modal-overlay">
  <div class="modal-content">
    <h2 class="modal-title">Importing...</h2>

    <div class="progress-container">
      <div class="progress-bar">
        <div class="progress-fill" style="width: {progress}%"></div>
      </div>
      <p class="progress-text">{progress}%</p>
    </div>

    <p class="status-text">Processing transactions...</p>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }

  .modal-content {
    background: white;
    border-radius: 12px;
    padding: 24px;
    max-width: 400px;
    width: 100%;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  }

  .modal-title {
    margin: 0 0 24px 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: #1c1c1e;
    text-align: center;
  }

  .progress-container {
    margin-bottom: 20px;
  }

  .progress-bar {
    width: 100%;
    height: 12px;
    background-color: #e5e5ea;
    border-radius: 6px;
    overflow: hidden;
    margin-bottom: 12px;
  }

  .progress-fill {
    height: 100%;
    background-color: #28a745;
    border-radius: 6px;
    transition: width 0.2s ease;
  }

  .progress-text {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 600;
    color: #1c1c1e;
    text-align: center;
  }

  .status-text {
    margin: 0;
    font-size: 0.95rem;
    color: #666;
    text-align: center;
  }

  @media (max-width: 480px) {
    .modal-content {
      padding: 20px;
    }

    .modal-title {
      font-size: 1.3rem;
    }
  }
</style>