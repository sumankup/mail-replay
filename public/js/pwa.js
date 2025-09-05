// PWA Service Worker Registration

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        console.log('Service Worker registered with scope:', registration.scope);
      })
      .catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
  });
}

// Offline/Online Status Management
function updateOnlineStatus() {
  const statusElement = document.createElement('div');
  statusElement.id = 'connection-status';
  statusElement.style.position = 'fixed';
  statusElement.style.bottom = '20px';
  statusElement.style.left = '50%';
  statusElement.style.transform = 'translateX(-50%)';
  statusElement.style.padding = '10px 20px';
  statusElement.style.borderRadius = '4px';
  statusElement.style.zIndex = '1000';
  statusElement.style.transition = 'opacity 0.3s ease-in-out';
  statusElement.style.opacity = '0';
  document.body.appendChild(statusElement);
  
  function showStatus(online) {
    const existingElement = document.getElementById('connection-status');
    if (existingElement) {
      existingElement.style.backgroundColor = online ? '#d4edda' : '#f8d7da';
      existingElement.style.color = online ? '#155724' : '#721c24';
      existingElement.style.border = online ? '1px solid #c3e6cb' : '1px solid #f5c6cb';
      existingElement.textContent = online ? 'You are back online!' : 'You are offline. Some features may be limited.';
      existingElement.style.opacity = '1';
      
      // Hide the status message after 3 seconds if online
      if (online) {
        setTimeout(() => {
          existingElement.style.opacity = '0';
        }, 3000);
      }
    }
  }
  
  // Initial status check
  showStatus(navigator.onLine);
  
  // Add event listeners for online/offline events
  window.addEventListener('online', () => {
    document.body.classList.remove('offline');
    showStatus(true);
  });
  
  window.addEventListener('offline', () => {
    document.body.classList.add('offline');
    showStatus(false);
  });
}

// Initialize offline/online status management
window.addEventListener('load', updateOnlineStatus);

// Add install prompt handling
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  // Prevent Chrome 67 and earlier from automatically showing the prompt
  e.preventDefault();
  // Stash the event so it can be triggered later
  deferredPrompt = e;
  
  // Dispatch an event to notify any install buttons
  const installAvailableEvent = new CustomEvent('pwa-install-available');
  window.dispatchEvent(installAvailableEvent);
});

// Listen for install button clicks
window.addEventListener('pwa-install-clicked', async () => {
  if (deferredPrompt) {
    // Show the install prompt
    deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    // We've used the prompt, and can't use it again, so clear it
    deferredPrompt = null;
  }
});

// Listen for the 'appinstalled' event
window.addEventListener('appinstalled', (e) => {
  console.log('PWA was installed');
  // Optionally show a message to the user
  const statusElement = document.getElementById('connection-status');
  if (statusElement) {
    statusElement.style.backgroundColor = '#d4edda';
    statusElement.style.color = '#155724';
    statusElement.style.border = '1px solid #c3e6cb';
    statusElement.textContent = 'App installed successfully!';
    statusElement.style.opacity = '1';
    
    setTimeout(() => {
      statusElement.style.opacity = '0';
    }, 3000);
  }
});