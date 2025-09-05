// Offline Indicator Component

class OfflineIndicator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.render();
    this.updateStatus();
  }

  connectedCallback() {
    window.addEventListener('online', () => this.updateStatus());
    window.addEventListener('offline', () => this.updateStatus());
  }

  disconnectedCallback() {
    window.removeEventListener('online', () => this.updateStatus());
    window.removeEventListener('offline', () => this.updateStatus());
  }

  updateStatus() {
    const isOnline = navigator.onLine;
    const indicator = this.shadowRoot.querySelector('.offline-indicator');
    
    if (isOnline) {
      indicator.classList.remove('visible');
    } else {
      indicator.classList.add('visible');
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        .offline-indicator {
          position: fixed;
          bottom: 20px;
          left: 20px;
          background-color: #f44336;
          color: white;
          padding: 8px 16px;
          border-radius: 4px;
          font-size: 14px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
          display: flex;
          align-items: center;
          gap: 8px;
          transform: translateY(100px);
          opacity: 0;
          transition: transform 0.3s ease, opacity 0.3s ease;
          z-index: 9999;
        }
        
        .offline-indicator.visible {
          transform: translateY(0);
          opacity: 1;
        }
        
        .offline-icon {
          width: 16px;
          height: 16px;
        }
      </style>
      
      <div class="offline-indicator">
        <svg class="offline-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="1" y1="1" x2="23" y2="23"></line>
          <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"></path>
          <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"></path>
          <path d="M10.71 5.05A16 16 0 0 1 22.58 9"></path>
          <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"></path>
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
          <line x1="12" y1="20" x2="12.01" y2="20"></line>
        </svg>
        You are offline
      </div>
    `;
  }
}

// Define the custom element
customElements.define('offline-indicator', OfflineIndicator);