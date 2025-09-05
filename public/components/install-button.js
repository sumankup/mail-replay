// PWA Install Button Component

class InstallButton extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  connectedCallback() {
    // Check if the app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.style.display = 'none';
      return;
    }

    // Show the button only if the install prompt is available
    window.addEventListener('beforeinstallprompt', (e) => {
      this.style.display = 'block';
    });

    // Hide the button after installation
    window.addEventListener('appinstalled', (e) => {
      this.style.display = 'none';
    });
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: none; /* Hidden by default until install prompt is available */
        }
        
        .install-button {
          background-color: #4a6cf7;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: background-color 0.2s ease;
        }
        
        .install-button:hover {
          background-color: #3a5ce5;
        }
        
        .install-icon {
          width: 16px;
          height: 16px;
        }
      </style>
      
      <button class="install-button" id="installButton">
        <svg class="install-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        Install App
      </button>
    `;

    // Add click event listener
    this.shadowRoot.getElementById('installButton').addEventListener('click', () => {
      // The actual install logic is handled in pwa.js
      const event = new CustomEvent('pwa-install-clicked');
      window.dispatchEvent(event);
    });
  }
}

// Define the custom element
customElements.define('install-button', InstallButton);