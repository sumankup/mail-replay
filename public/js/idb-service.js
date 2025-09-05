/**
 * IndexedDB Service for MailMuse AI
 * Provides offline data storage capabilities
 */

const IDBService = (() => {
  const DB_NAME = 'mailmuse-db';
  const DB_VERSION = 1;
  let db;

  // Database stores configuration
  const stores = {
    responses: { keyPath: 'id', indexes: [{ name: 'createdAt', keyPath: 'createdAt' }] },
    userProfile: { keyPath: 'id' },
    tones: { keyPath: 'id' }
  };

  /**
   * Initialize the database
   * @returns {Promise} - Resolves when DB is ready
   */
  const initDB = () => {
    return new Promise((resolve, reject) => {
      if (db) {
        resolve(db);
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => {
        console.error('IndexedDB error:', event.target.error);
        reject('Could not open IndexedDB');
      };

      request.onsuccess = (event) => {
        db = event.target.result;
        resolve(db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create object stores for each data type
        Object.entries(stores).forEach(([storeName, config]) => {
          if (!db.objectStoreNames.contains(storeName)) {
            const store = db.createObjectStore(storeName, { keyPath: config.keyPath });
            
            // Create indexes if defined
            if (config.indexes) {
              config.indexes.forEach(index => {
                store.createIndex(index.name, index.keyPath);
              });
            }
          }
        });
      };
    });
  };

  /**
   * Add or update an item in a store
   * @param {string} storeName - Name of the store
   * @param {Object} item - Item to store
   * @returns {Promise} - Resolves with the key of the stored item
   */
  const saveItem = async (storeName, item) => {
    await initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(item);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Get an item from a store by its key
   * @param {string} storeName - Name of the store
   * @param {string|number} key - Key of the item
   * @returns {Promise} - Resolves with the item or null if not found
   */
  const getItem = async (storeName, key) => {
    await initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);
      
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Get all items from a store
   * @param {string} storeName - Name of the store
   * @returns {Promise} - Resolves with an array of items
   */
  const getAllItems = async (storeName) => {
    await initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Delete an item from a store by its key
   * @param {string} storeName - Name of the store
   * @param {string|number} key - Key of the item
   * @returns {Promise} - Resolves when the item is deleted
   */
  const deleteItem = async (storeName, key) => {
    await initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Clear all items from a store
   * @param {string} storeName - Name of the store
   * @returns {Promise} - Resolves when the store is cleared
   */
  const clearStore = async (storeName) => {
    await initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  };

  // Initialize the database when the service is loaded
  initDB().catch(err => console.error('Failed to initialize IndexedDB:', err));

  // Public API
  return {
    saveItem,
    getItem,
    getAllItems,
    deleteItem,
    clearStore
  };
})();