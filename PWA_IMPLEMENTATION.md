# Progressive Web App (PWA) Implementation Guide for MailMuse

This guide provides step-by-step instructions for implementing Progressive Web App (PWA) capabilities in the MailMuse application.

## What is a PWA?

A Progressive Web App (PWA) is a web application that uses modern web capabilities to deliver an app-like experience to users. PWAs are:

- **Reliable**: Load instantly, even in uncertain network conditions
- **Fast**: Respond quickly to user interactions
- **Engaging**: Feel like a natural app on the device, with immersive user experience

## Implementation Steps

### 1. Create a Web App Manifest

The web app manifest is a JSON file that provides information about your application (such as name, author, icon, and description) in a text file.

**Create a file named `manifest.json` in the public directory:**

```json
{
  "name": "MailMuse AI",
  "short_name": "MailMuse",
  "description": "AI-powered email assistant for professionals",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#4a6cf7",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

**Link the manifest in your HTML:**

Add the following line to the `<head>` section of your main HTML file (index.html):

```html
<link rel="manifest" href="/manifest.json">
```

### 2. Add Meta Tags for Mobile Devices

Add the following meta tags to the `<head>` section of your HTML:

```html
<!-- Theme color for browser UI -->
<meta name="theme-color" content="#4a6cf7">

<!-- iOS specific -->
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="MailMuse">

<!-- iOS icons -->
<link rel="apple-touch-icon" href="/icons/icon-152x152.png">
<link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png">
<link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-180x180.png">
<link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-167x167.png">

<!-- iOS splash screens -->
<link rel="apple-touch-startup-image" href="/icons/splash-2048x2732.png" media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-1668x2388.png" media="(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-1668x2224.png" media="(device-width: 834px) and (device-height: 1112px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-1536x2048.png" media="(device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-1242x2688.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-1125x2436.png" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-828x1792.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-750x1334.png" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/icons/splash-640x1136.png" media="(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
```

### 3. Create App Icons

Create icons in various sizes as specified in the manifest. You can use tools like:

- [Figma](https://www.figma.com/) for design
- [PWA Asset Generator](https://github.com/onderceylan/pwa-asset-generator) to generate all required sizes
- [RealFaviconGenerator](https://realfavicongenerator.net/) for favicons and device-specific icons

Place all icons in a directory named `icons` in your public folder.

### 4. Implement a Service Worker

Service workers are scripts that run in the background and enable features like offline support, push notifications, and background sync.

**Create a file named `service-worker.js` in the public directory:**

```javascript
// Service Worker Version
const CACHE_VERSION = 'v1';
const CACHE_NAME = `mailmuse-${CACHE_VERSION}`;

// Assets to cache
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/main.css',
  '/js/app.js',
  '/js/vendor.js',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  // Add other important assets here
];

// API routes to cache
const API_CACHE_NAME = `mailmuse-api-${CACHE_VERSION}`;
const API_ROUTES = [
  '/api/tones',
  // Add other API routes that should be cached
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      // Cache static assets
      caches.open(CACHE_NAME).then((cache) => {
        return cache.addAll(STATIC_ASSETS);
      }),
      // Cache API routes
      caches.open(API_CACHE_NAME).then((cache) => {
        return cache.addAll(API_ROUTES);
      })
    ])
    .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cacheName) => {
            return (
              cacheName.startsWith('mailmuse-') &&
              cacheName !== CACHE_NAME &&
              cacheName !== API_CACHE_NAME
            );
          })
          .map((cacheName) => {
            return caches.delete(cacheName);
          })
      );
    })
    .then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Handle API requests
  if (event.request.url.includes('/api/')) {
    event.respondWith(networkFirstStrategy(event.request));
    return;
  }
  
  // Handle static assets
  event.respondWith(cacheFirstStrategy(event.request));
});

// Cache-first strategy for static assets
async function cacheFirstStrategy(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    // If both cache and network fail, return offline page for navigation requests
    if (request.mode === 'navigate') {
      return caches.match('/offline.html');
    }
    throw error;
  }
}

// Network-first strategy for API requests
async function networkFirstStrategy(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(API_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    throw error;
  }
}

// Background sync for offline form submissions
self.addEventListener('sync', (event) => {
  if (event.tag === 'email-generation') {
    event.waitUntil(syncEmailGeneration());
  }
});

async function syncEmailGeneration() {
  try {
    const db = await openDB();
    const pendingRequests = await db.getAll('pendingRequests');
    
    for (const request of pendingRequests) {
      try {
        const response = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${request.token}`
          },
          body: JSON.stringify(request.data)
        });
        
        if (response.ok) {
          await db.delete('pendingRequests', request.id);
        }
      } catch (error) {
        console.error('Failed to sync request:', error);
      }
    }
  } catch (error) {
    console.error('Error during sync:', error);
  }
}

// Helper function to open IndexedDB
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('mailmuseOfflineDB', 1);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('pendingRequests')) {
        db.createObjectStore('pendingRequests', { keyPath: 'id', autoIncrement: true });
      }
    };
    
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

// Push notification event
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    
    const options = {
      body: data.body,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/badge-72x72.png',
      data: data.url ? { url: data.url } : {}
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.notification.data && event.notification.data.url) {
    event.waitUntil(
      clients.openWindow(event.notification.data.url)
    );
  } else {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
```

**Create an offline fallback page (`offline.html`):**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MailMuse - Offline</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      padding: 20px;
      text-align: center;
      color: #333;
      background-color: #f9f9f9;
    }
    .container {
      max-width: 500px;
    }
    h1 {
      color: #4a6cf7;
    }
    .icon {
      font-size: 64px;
      margin-bottom: 20px;
    }
    .btn {
      background-color: #4a6cf7;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      font-size: 16px;
      cursor: pointer;
      margin-top: 20px;
    }
    .btn:hover {
      background-color: #3a5ce5;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon">📶</div>
    <h1>You're offline</h1>
    <p>It looks like you've lost your internet connection. Some features of MailMuse require an internet connection to work properly.</p>
    <p>Please check your connection and try again.</p>
    <button class="btn" onclick="window.location.reload()">Try Again</button>
  </div>
</body>
</html>
```

**Register the service worker in your main JavaScript file:**

```javascript
// Check if service workers are supported
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('Service Worker registered with scope:', registration.scope);
      })
      .catch(error => {
        console.error('Service Worker registration failed:', error);
      });
  });
}
```

### 5. Implement IndexedDB for Offline Data Storage

Create a utility file for IndexedDB operations (`/src/utils/db.js`):

```javascript
const DB_NAME = 'mailmuseOfflineDB';
const DB_VERSION = 1;

// Open the database
export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create object stores
      if (!db.objectStoreNames.contains('pendingRequests')) {
        db.createObjectStore('pendingRequests', { keyPath: 'id', autoIncrement: true });
      }
      
      if (!db.objectStoreNames.contains('responses')) {
        db.createObjectStore('responses', { keyPath: 'id' });
      }
      
      if (!db.objectStoreNames.contains('tones')) {
        db.createObjectStore('tones', { keyPath: 'id' });
      }
    };
    
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

// Save data to an object store
export async function saveToStore(storeName, data) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.add(data);
    
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

// Get all items from an object store
export async function getAllFromStore(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();
    
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

// Get an item by ID from an object store
export async function getFromStore(storeName, id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);
    
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

// Delete an item from an object store
export async function deleteFromStore(storeName, id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);
    
    request.onsuccess = (event) => resolve();
    request.onerror = (event) => reject(event.target.error);
  });
}

// Clear an entire object store
export async function clearStore(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();
    
    request.onsuccess = (event) => resolve();
    request.onerror = (event) => reject(event.target.error);
  });
}
```

### 6. Implement Offline Support in API Services

Update your API service to handle offline scenarios (`/src/services/api-service.js`):

```javascript
import { saveToStore, getAllFromStore } from '../utils/db';

// Check if the device is online
const isOnline = () => navigator.onLine;

// Generic API request function with offline support
export async function apiRequest(url, options = {}) {
  if (!isOnline()) {
    // If it's a GET request, try to return cached data
    if (!options.method || options.method === 'GET') {
      try {
        // Try to get cached data from IndexedDB
        const cachedData = await getCachedData(url);
        if (cachedData) {
          return cachedData;
        }
      } catch (error) {
        console.error('Error retrieving cached data:', error);
      }
    } else {
      // For non-GET requests, queue them for later
      await queueRequest(url, options);
      return { queued: true, message: 'Request queued for when you are back online' };
    }
    
    throw new Error('You are offline and no cached data is available');
  }
  
  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Cache successful GET responses
    if (!options.method || options.method === 'GET') {
      await cacheData(url, data);
    }
    
    return data;
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// Queue a request for when the device comes back online
async function queueRequest(url, options) {
  try {
    await saveToStore('pendingRequests', {
      url,
      options,
      timestamp: Date.now(),
      token: getAuthToken() // Get the current auth token
    });
    
    // Register for background sync if available
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      const registration = await navigator.serviceWorker.ready;
      await registration.sync.register('email-generation');
    }
  } catch (error) {
    console.error('Failed to queue request:', error);
    throw error;
  }
}

// Get the current authentication token
function getAuthToken() {
  return localStorage.getItem('authToken');
}

// Cache API response data
async function cacheData(url, data) {
  try {
    const key = getCacheKey(url);
    await saveToStore('responses', {
      id: key,
      data,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Failed to cache data:', error);
  }
}

// Get cached data for a URL
async function getCachedData(url) {
  try {
    const key = getCacheKey(url);
    const cachedItem = await getFromStore('responses', key);
    
    if (cachedItem) {
      // Check if cache is still valid (24 hours)
      const now = Date.now();
      const cacheAge = now - cachedItem.timestamp;
      const cacheValid = cacheAge < 24 * 60 * 60 * 1000; // 24 hours
      
      if (cacheValid) {
        return cachedItem.data;
      }
    }
    
    return null;
  } catch (error) {
    console.error('Failed to get cached data:', error);
    return null;
  }
}

// Generate a cache key from a URL
function getCacheKey(url) {
  return url.replace(/[^a-z0-9]/gi, '_').toLowerCase();
}

// Listen for online/offline events
export function setupNetworkListeners() {
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
}

// Handle coming back online
async function handleOnline() {
  document.body.classList.remove('offline');
  
  // Process any pending requests
  try {
    const pendingRequests = await getAllFromStore('pendingRequests');
    
    if (pendingRequests.length > 0) {
      // Notify the user
      showNotification('You are back online. Processing pending requests...');
      
      // Process each request
      for (const request of pendingRequests) {
        try {
          await fetch(request.url, request.options);
          await deleteFromStore('pendingRequests', request.id);
        } catch (error) {
          console.error('Failed to process pending request:', error);
        }
      }
      
      showNotification('All pending requests processed');
    }
  } catch (error) {
    console.error('Failed to process pending requests:', error);
  }
}

// Handle going offline
function handleOffline() {
  document.body.classList.add('offline');
  showNotification('You are offline. Some features may be limited.');
}

// Show a notification to the user
function showNotification(message) {
  // Implement your notification UI here
  console.log(message);
}
```

### 7. Add Install Prompt Handling

Create a component to handle the PWA install prompt (`/src/components/InstallPrompt.js`):

```javascript
import React, { useState, useEffect } from 'react';
import './InstallPrompt.css';

const InstallPrompt = () => {
  const [installPromptEvent, setInstallPromptEvent] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      // Stash the event so it can be triggered later
      setInstallPromptEvent(e);
      // Check if the user has already dismissed or installed
      const hasPromptBeenShown = localStorage.getItem('installPromptShown');
      if (!hasPromptBeenShown) {
        setShowPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (!installPromptEvent) return;

    // Show the install prompt
    installPromptEvent.prompt();

    // Wait for the user to respond to the prompt
    installPromptEvent.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      // Clear the saved prompt since it can't be used again
      setInstallPromptEvent(null);
      setShowPrompt(false);
      // Mark that we've shown the prompt
      localStorage.setItem('installPromptShown', 'true');
    });
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Don't show again for a week
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);
    localStorage.setItem('installPromptShown', expiryDate.toISOString());
  };

  if (!showPrompt) return null;

  return (
    <div className="install-prompt">
      <div className="install-prompt-content">
        <div className="install-prompt-icon">📱</div>
        <div className="install-prompt-text">
          <h3>Install MailMuse</h3>
          <p>Install this application on your device for quick and easy access when you're on the go.</p>
        </div>
        <div className="install-prompt-actions">
          <button className="install-btn" onClick={handleInstallClick}>Install</button>
          <button className="dismiss-btn" onClick={handleDismiss}>Not Now</button>
        </div>
      </div>
    </div>
  );
};

export default InstallPrompt;
```

Add the corresponding CSS (`/src/components/InstallPrompt.css`):

```css
.install-prompt {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  max-width: 400px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  animation: slideUp 0.3s ease-out;
}

.install-prompt-content {
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.install-prompt-icon {
  font-size: 36px;
  margin-bottom: 12px;
  align-self: center;
}

.install-prompt-text {
  margin-bottom: 16px;
}

.install-prompt-text h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #333;
}

.install-prompt-text p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.install-prompt-actions {
  display: flex;
  justify-content: space-between;
}

.install-btn {
  background-color: #4a6cf7;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  flex-grow: 1;
  margin-right: 8px;
}

.dismiss-btn {
  background-color: transparent;
  color: #666;
  border: 1px solid #ddd;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

@keyframes slideUp {
  from {
    transform: translate(-50%, 100%);
    opacity: 0;
  }
  to {
    transform: translate(-50%, 0);
    opacity: 1;
  }
}

/* Styles for offline mode */
body.offline .install-prompt {
  display: none;
}
```

### 8. Add Offline UI Indicators

Create a component to show offline status (`/src/components/OfflineIndicator.js`):

```javascript
import React, { useState, useEffect } from 'react';
import './OfflineIndicator.css';

const OfflineIndicator = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      // Show the indicator briefly when coming back online
      setShowIndicator(true);
      setTimeout(() => setShowIndicator(false), 3000);
    };

    const handleOffline = () => {
      setIsOffline(true);
      setShowIndicator(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showIndicator) return null;

  return (
    <div className={`offline-indicator ${isOffline ? 'offline' : 'online'}`}>
      <div className="offline-indicator-icon">
        {isOffline ? '📶' : '✓'}
      </div>
      <div className="offline-indicator-text">
        {isOffline 
          ? 'You are offline. Some features may be limited.'
          : 'You are back online!'}
      </div>
      {!isOffline && (
        <button 
          className="offline-indicator-close" 
          onClick={() => setShowIndicator(false)}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default OfflineIndicator;
```

Add the corresponding CSS (`/src/components/OfflineIndicator.css`):

```css
.offline-indicator {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  padding: 10px 16px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  animation: slideDown 0.3s ease-out;
  max-width: 90%;
}

.offline-indicator.offline {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.offline-indicator.online {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.offline-indicator-icon {
  margin-right: 10px;
  font-size: 18px;
}

.offline-indicator-text {
  font-size: 14px;
}

.offline-indicator-close {
  margin-left: 10px;
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: inherit;
  padding: 0 5px;
}

@keyframes slideDown {
  from {
    transform: translate(-50%, -100%);
    opacity: 0;
  }
  to {
    transform: translate(-50%, 0);
    opacity: 1;
  }
}
```

### 9. Add PWA Components to Your App

Update your main App component to include the PWA components:

```javascript
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import InstallPrompt from './components/InstallPrompt';
import OfflineIndicator from './components/OfflineIndicator';
// Import your other components

function App() {
  return (
    <Router>
      <div className="App">
        <OfflineIndicator />
        <InstallPrompt />
        {/* Your existing app structure */}
        <Routes>
          {/* Your routes */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
```

### 10. Test Your PWA Implementation

1. **Lighthouse Audit**:
   - Open Chrome DevTools
   - Go to the Lighthouse tab
   - Select "Progressive Web App" category
   - Run the audit
   - Address any issues identified

2. **Manual Testing**:
   - Test offline functionality by toggling the network in Chrome DevTools
   - Test installation on various devices
   - Verify that cached content is available offline
   - Test background sync by submitting forms while offline

### 11. Deploy Your PWA

When deploying your PWA, ensure that:

1. All files are served over HTTPS
2. The server is configured to serve the correct MIME types
3. The service worker is served from the root directory
4. The manifest.json file is properly linked

## PWA Checklist

Use this checklist to ensure your PWA implementation is complete:

- [ ] Web app manifest with proper icons
- [ ] Service worker for offline support
- [ ] HTTPS implementation
- [ ] Responsive design for all device sizes
- [ ] Fast load time (under 3 seconds)
- [ ] Works offline or with poor connectivity
- [ ] Installable on supported devices
- [ ] Proper meta tags for iOS and Android
- [ ] Offline fallback page
- [ ] Background sync for offline actions
- [ ] Push notification support
- [ ] Offline data storage with IndexedDB
- [ ] Network status indicators
- [ ] Install prompt handling

## Resources

- [Google's PWA Checklist](https://web.dev/pwa-checklist/)
- [MDN Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Workbox Documentation](https://developers.google.com/web/tools/workbox)
- [PWA Builder](https://www.pwabuilder.com/)
- [Lighthouse PWA Audits](https://developers.google.com/web/tools/lighthouse/audits/pwa)

## Next Steps

After implementing the basic PWA capabilities, consider these advanced features:

1. **Push Notifications**: Implement push notifications for user engagement
2. **Periodic Background Sync**: Keep content fresh even when the app isn't open
3. **Web Share API**: Allow users to share content from your PWA
4. **Credential Management API**: Streamline the sign-in process
5. **Payment Request API**: Simplify the checkout process

These advanced features can further enhance the user experience and make your PWA feel more like a native application.