# SQLite Optimization Guide

## Overview

This guide provides recommendations for optimizing SQLite performance in the MailMuse AI application. SQLite is lightweight and efficient, but proper configuration can significantly improve its performance, especially under production loads.

## Configuration Optimizations

### 1. Journal Mode

Use Write-Ahead Logging (WAL) mode for better concurrency and performance:

```javascript
// In config/database.js
const sequelize = new Sequelize({
  // ... other options
  dialectOptions: {
    pragma: {
      'journal_mode': 'WAL'
    }
  }
});
```

WAL mode allows multiple readers to access the database while a writer is active, significantly improving concurrency.

### 2. Synchronous Setting

Adjust the synchronous setting based on your reliability vs. performance needs:

```javascript
// In config/database.js
dialectOptions: {
  pragma: {
    // Options from safest to fastest:
    // 'synchronous': 'FULL',    // Maximum durability, slower performance
    // 'synchronous': 'NORMAL',  // Good balance (recommended)
    'synchronous': 'NORMAL'      // Good balance between safety and speed
  }
}
```

### 3. Cache Size

Increase the cache size to improve performance:

```javascript
dialectOptions: {
  pragma: {
    // Set cache size to 64MB (-64000 pages of 1KB each)
    'cache_size': -64000
  }
}
```

Adjust based on your server's available memory. For production servers with sufficient RAM, consider higher values.

### 4. Temp Store

Store temporary tables and indices in memory:

```javascript
dialectOptions: {
  pragma: {
    'temp_store': 'MEMORY'
  }
}
```

### 5. Memory-Mapped I/O

For read-heavy workloads, consider memory mapping the database file:

```javascript
dialectOptions: {
  pragma: {
    'mmap_size': 30000000000  // 30GB, adjust based on available memory
  }
}
```

## Query Optimization

### 1. Indexing Strategy

Ensure proper indexes on frequently queried columns:

```javascript
// Example in a Sequelize model
const User = sequelize.define('User', {
  // fields...
}, {
  indexes: [
    { fields: ['email'] },
    { fields: ['createdAt'] },
    // Composite index for common query patterns
    { fields: ['status', 'type'] }
  ]
});
```

Review your application's query patterns and add indexes accordingly.

### 2. Transactions

Use transactions for multiple related operations:

```javascript
async function createUserWithProfile() {
  const t = await sequelize.transaction();
  
  try {
    const user = await User.create({ /* user data */ }, { transaction: t });
    await Profile.create({ 
      userId: user.id, 
      /* profile data */ 
    }, { transaction: t });
    
    await t.commit();
    return user;
  } catch (error) {
    await t.rollback();
    throw error;
  }
}
```

### 3. Batch Operations

Use bulk operations instead of multiple individual queries:

```javascript
// Instead of multiple inserts
await User.bulkCreate(usersArray);

// Instead of multiple updates
await User.update({ status: 'active' }, {
  where: {
    id: { [Op.in]: userIds }
  }
});
```

### 4. Optimize SELECT Queries

Only select the columns you need:

```javascript
// Instead of User.findAll()
const users = await User.findAll({
  attributes: ['id', 'name', 'email'],  // Only select needed fields
  where: { status: 'active' }
});
```

## Maintenance Operations

### 1. Regular VACUUM

Implement regular VACUUM operations to reclaim space and defragment the database:

```javascript
// Schedule this during low-usage periods
async function vacuumDatabase() {
  const [results] = await sequelize.query('VACUUM;');
  console.log('Database vacuum completed');
  return results;
}
```

Consider scheduling this weekly or monthly depending on your write volume.

### 2. Analyze for Query Optimization

Run ANALYZE to update SQLite's internal statistics for better query planning:

```javascript
async function analyzeDatabase() {
  await sequelize.query('ANALYZE;');
  console.log('Database analyze completed');
}
```

### 3. Check for Integrity

Periodically check database integrity:

```javascript
async function checkIntegrity() {
  const [results] = await sequelize.query('PRAGMA integrity_check;');
  console.log('Integrity check result:', results);
  return results[0]['integrity_check'] === 'ok';
}
```

## Connection Pooling

Configure connection pooling appropriately for SQLite:

```javascript
const sequelize = new Sequelize({
  // ... other options
  pool: {
    max: 5,       // Maximum number of connections
    min: 0,       // Minimum number of connections
    idle: 10000,  // Maximum time (ms) that a connection can be idle
    acquire: 30000 // Maximum time (ms) to get a connection
  }
});
```

Since SQLite has limitations with concurrent writes, a smaller pool size (5-10) is usually sufficient.

## File System Considerations

### 1. Database Location

Place the SQLite database file on a fast storage device:

```javascript
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: '/path/to/fast/storage/database.sqlite'
});
```

### 2. File Permissions

Ensure proper file permissions for security and access:

```bash
# Set appropriate permissions (readable/writable by app user only)
chmod 600 database.sqlite
```

### 3. Directory Permissions

Ensure the directory has proper permissions for the SQLite journal files:

```bash
chmod 700 /path/to/database/directory
```

## Monitoring and Profiling

### 1. Query Logging

Enable query logging during development to identify slow queries:

```javascript
const sequelize = new Sequelize({
  // ... other options
  logging: (sql, timing) => {
    if (timing && timing > 100) { // Log queries taking more than 100ms
      console.log(`Slow query (${timing}ms): ${sql}`);
    }
  },
  benchmark: true
});
```

### 2. Performance Metrics

Implement monitoring for database performance:

```javascript
async function getDatabaseStats() {
  const stats = {};
  
  // Get database size
  const [sizeResult] = await sequelize.query("SELECT page_count * page_size as size FROM pragma_page_count(), pragma_page_size();");
  stats.databaseSize = sizeResult[0].size;
  
  // Get table counts
  const [tables] = await sequelize.query("SELECT name FROM sqlite_master WHERE type='table';");
  stats.tables = {};
  
  for (const table of tables) {
    const [count] = await sequelize.query(`SELECT COUNT(*) as count FROM ${table.name};`);
    stats.tables[table.name] = count[0].count;
  }
  
  return stats;
}
```

## Production Recommendations

1. **Regular Backups**: Implement automated backups as described in SQLITE_BACKUP.md
2. **Monitoring**: Set up alerts for database size, query performance, and errors
3. **Load Testing**: Test the application under expected production load before deployment
4. **Scaling Strategy**: For high-traffic applications, consider read replicas or eventual migration to a client-server database

## Conclusion

By implementing these optimizations, your SQLite database will be well-prepared for production use. Remember that SQLite works best for applications with moderate concurrent write loads. If your application grows to have very high concurrency needs, consider migrating to a client-server database system like PostgreSQL.