/**
 * PWA Testing Utility
 * This script helps test PWA functionality
 */

const PWATest = (() => {
  // Check if the app is running in standalone mode (installed PWA)
  const isInStandaloneMode = () => {
    return window.matchMedia('(display-mode: standalone)').matches || 
           window.navigator.standalone || 
           document.referrer.includes('android-app://');
  };

  // Check if service worker is supported
  const isServiceWorkerSupported = () => {
    return 'serviceWorker' in navigator;
  };

  // Check if the app can be installed (has a manifest with required fields)
  const canBeInstalled = async () => {
    if (!isServiceWorkerSupported()) return false;
    
    try {
      const manifestLink = document.querySelector('link[rel="manifest"]');
      if (!manifestLink) return false;
      
      const manifestResponse = await fetch(manifestLink.href);
      if (!manifestResponse.ok) return false;
      
      const manifest = await manifestResponse.json();
      
      // Check for minimum required fields
      return !!(manifest.name && manifest.icons && manifest.icons.length > 0);
    } catch (error) {
      console.error('Error checking manifest:', error);
      return false;
    }
  };

  // Test service worker registration
  const testServiceWorkerRegistration = async () => {
    if (!isServiceWorkerSupported()) {
      return { success: false, message: 'Service Worker is not supported in this browser' };
    }
    
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        return { success: false, message: 'Service Worker is not registered' };
      }
      
      return { 
        success: true, 
        message: 'Service Worker is registered', 
        details: {
          scope: registration.scope,
          active: !!registration.active,
          installing: !!registration.installing,
          waiting: !!registration.waiting
        }
      };
    } catch (error) {
      return { success: false, message: `Service Worker registration check failed: ${error.message}` };
    }
  };

  // Test cache storage
  const testCacheStorage = async () => {
    if (!('caches' in window)) {
      return { success: false, message: 'Cache Storage API is not supported in this browser' };
    }
    
    try {
      const cacheNames = await caches.keys();
      const mailMuseCaches = cacheNames.filter(name => name.includes('mailmuse'));
      
      return { 
        success: mailMuseCaches.length > 0, 
        message: mailMuseCaches.length > 0 ? 
          `Found ${mailMuseCaches.length} MailMuse caches` : 
          'No MailMuse caches found',
        caches: mailMuseCaches
      };
    } catch (error) {
      return { success: false, message: `Cache Storage check failed: ${error.message}` };
    }
  };

  // Test IndexedDB
  const testIndexedDB = async () => {
    if (!('indexedDB' in window)) {
      return { success: false, message: 'IndexedDB is not supported in this browser' };
    }
    
    try {
      // Open a connection to check if our database exists
      const request = indexedDB.open('mailmuse-db');
      
      return new Promise((resolve) => {
        request.onerror = () => {
          resolve({ success: false, message: 'Failed to open IndexedDB database' });
        };
        
        request.onsuccess = (event) => {
          const db = event.target.result;
          const storeNames = Array.from(db.objectStoreNames);
          db.close();
          
          resolve({ 
            success: storeNames.length > 0, 
            message: storeNames.length > 0 ? 
              `IndexedDB database exists with ${storeNames.length} stores` : 
              'IndexedDB database exists but has no stores',
            stores: storeNames
          });
        };
        
        request.onupgradeneeded = (event) => {
          // This should not happen if the database already exists
          const db = event.target.result;
          db.close();
          resolve({ success: false, message: 'IndexedDB database does not exist yet' });
        };
      });
    } catch (error) {
      return { success: false, message: `IndexedDB check failed: ${error.message}` };
    }
  };

  // Run all tests and return results
  const runAllTests = async () => {
    const results = {
      isStandalone: isInStandaloneMode(),
      serviceWorkerSupported: isServiceWorkerSupported(),
      canBeInstalled: await canBeInstalled(),
      serviceWorker: await testServiceWorkerRegistration(),
      cacheStorage: await testCacheStorage(),
      indexedDB: await testIndexedDB()
    };
    
    // Calculate overall status
    const requiredTests = ['serviceWorkerSupported', 'canBeInstalled'];
    const optionalTests = ['serviceWorker', 'cacheStorage', 'indexedDB'];
    
    const requiredPassed = requiredTests.every(test => results[test] === true);
    const optionalPassed = optionalTests.filter(test => 
      results[test] && results[test].success === true
    ).length;
    
    results.overallStatus = {
      required: requiredPassed ? 'PASS' : 'FAIL',
      optional: `${optionalPassed}/${optionalTests.length} passed`,
      ready: requiredPassed && optionalPassed >= 2
    };
    
    return results;
  };

  // Public API
  return {
    isInStandaloneMode,
    isServiceWorkerSupported,
    canBeInstalled,
    testServiceWorkerRegistration,
    testCacheStorage,
    testIndexedDB,
    runAllTests
  };
})();

// Add a simple UI for testing if this script is loaded directly
if (typeof document !== 'undefined' && document.currentScript.getAttribute('data-test-ui') === 'true') {
  document.addEventListener('DOMContentLoaded', async () => {
    const results = await PWATest.runAllTests();
    console.log('PWA Test Results:', results);
    
    // Create a simple UI to display results
    const container = document.createElement('div');
    container.style.cssText = 'position: fixed; bottom: 20px; right: 20px; background: white; padding: 15px; border-radius: 5px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); max-width: 400px; z-index: 10000;';
    
    const title = document.createElement('h3');
    title.textContent = 'PWA Test Results';
    title.style.margin = '0 0 10px 0';
    container.appendChild(title);
    
    const status = document.createElement('div');
    status.style.cssText = `padding: 5px 10px; margin-bottom: 10px; border-radius: 3px; background: ${results.overallStatus.ready ? '#d4edda' : '#f8d7da'}; color: ${results.overallStatus.ready ? '#155724' : '#721c24'};`;
    status.textContent = results.overallStatus.ready ? 'PWA Ready ✓' : 'PWA Not Ready ✗';
    container.appendChild(status);
    
    const list = document.createElement('ul');
    list.style.cssText = 'margin: 0; padding: 0 0 0 20px;';
    
    // Add test results to the list
    const addListItem = (name, result, details = null) => {
      const item = document.createElement('li');
      item.style.margin = '5px 0';
      
      const success = typeof result === 'object' ? result.success : result;
      const message = typeof result === 'object' ? result.message : (result ? 'Pass' : 'Fail');
      
      item.innerHTML = `<strong>${name}:</strong> <span style="color: ${success ? 'green' : 'red'}">${message}</span>`;
      
      if (details) {
        const detailsEl = document.createElement('pre');
        detailsEl.style.cssText = 'margin: 5px 0 5px 15px; padding: 5px; background: #f5f5f5; border-radius: 3px; font-size: 12px; overflow: auto; max-height: 100px;';
        detailsEl.textContent = JSON.stringify(details, null, 2);
        item.appendChild(detailsEl);
      }
      
      list.appendChild(item);
    };
    
    addListItem('Running in Standalone Mode', results.isStandalone);
    addListItem('Service Worker Supported', results.serviceWorkerSupported);
    addListItem('Can Be Installed', results.canBeInstalled);
    addListItem('Service Worker', results.serviceWorker, results.serviceWorker.details);
    addListItem('Cache Storage', results.cacheStorage, results.cacheStorage.caches);
    addListItem('IndexedDB', results.indexedDB, results.indexedDB.stores);
    
    container.appendChild(list);
    
    // Add close button
    const closeButton = document.createElement('button');
    closeButton.textContent = 'Close';
    closeButton.style.cssText = 'margin-top: 10px; padding: 5px 10px; background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 3px; cursor: pointer;';
    closeButton.onclick = () => container.remove();
    container.appendChild(closeButton);
    
    document.body.appendChild(container);
  });
}