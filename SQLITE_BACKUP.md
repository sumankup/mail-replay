# SQLite Backup Strategy Guide

## Overview

This guide provides instructions for backing up and maintaining your SQLite database in the MailMuse AI application. SQLite stores all data in a single file, making backups straightforward but requiring careful handling to prevent data corruption.

## Backup Methods

### 1. Simple File Copy (Basic)

The simplest backup method is to copy the SQLite database file when the application is not running:

```bash
# Stop the application first
# Then copy the database file
cp database.sqlite database.sqlite.backup-$(date +%Y%m%d)
```

### 2. Using SQLite CLI (Recommended)

The SQLite command-line tool provides a more reliable backup method:

```bash
# Install SQLite CLI if not already installed
# macOS: brew install sqlite
# Ubuntu/Debian: sudo apt install sqlite3

# Create a backup
sqlite3 database.sqlite ".backup 'backup/database.sqlite.backup-$(date +%Y%m%d)'"
```

### 3. Automated Daily Backups

Create a backup script (`backup-sqlite.sh`):

```bash
#!/bin/bash

# Configuration
DB_PATH="/path/to/your/database.sqlite"
BACKUP_DIR="/path/to/backup/directory"
BACKUP_COUNT=7  # Number of backups to keep

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Create backup filename with timestamp
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="$BACKUP_DIR/database-$TIMESTAMP.sqlite"

# Create backup using SQLite's backup command
sqlite3 "$DB_PATH" ".backup '$BACKUP_FILE'"

# Compress the backup
gzip "$BACKUP_FILE"

# Remove old backups, keeping only the most recent $BACKUP_COUNT
ls -t "$BACKUP_DIR"/database-*.sqlite.gz | tail -n +$((BACKUP_COUNT+1)) | xargs rm -f

echo "Backup completed: ${BACKUP_FILE}.gz"
```

Make the script executable and schedule it with cron:

```bash
chmod +x backup-sqlite.sh

# Add to crontab (runs daily at 2 AM)
crontab -e
# Add this line:
0 2 * * * /path/to/backup-sqlite.sh
```

## Backup Verification

Regularly verify your backups to ensure they're usable:

```bash
# Create a temporary directory
mkdir -p /tmp/sqlite-test

# Copy the backup to the test directory
cp backup/database.sqlite.backup-20240101 /tmp/sqlite-test/

# Test the backup
sqlite3 /tmp/sqlite-test/database.sqlite.backup-20240101 "SELECT count(*) FROM sqlite_master;"
```

## Restore Procedure

### From a Backup File

```bash
# Stop the application first

# Restore from backup
cp backup/database.sqlite.backup-20240101 database.sqlite

# Verify permissions
chmod 644 database.sqlite
```

## Production Considerations

1. **Regular Backups**: Schedule daily backups at minimum
2. **Off-site Storage**: Copy backups to a different physical location or cloud storage
3. **Backup Rotation**: Implement a rotation policy (daily for a week, weekly for a month, monthly for a year)
4. **Monitoring**: Set up alerts for backup failures
5. **Testing**: Regularly test the restore process

## SQLite Optimization Tips

### 1. Regular Maintenance

Periodically run VACUUM to optimize the database:

```bash
sqlite3 database.sqlite "VACUUM;"
```

### 2. Performance Tuning

Add these pragmas to your database initialization for better performance:

```javascript
// In your database configuration
const sequelize = new Sequelize({
  // ... other options
  dialectOptions: {
    // SQLite optimization pragmas
    pragma: {
      'journal_mode': 'WAL',      // Write-Ahead Logging for better concurrency
      'synchronous': 'NORMAL',     // Balance between safety and performance
      'cache_size': -64000,        // Use 64MB of memory for DB cache
      'foreign_keys': 'ON',        // Enforce foreign key constraints
      'temp_store': 'MEMORY'       // Store temp tables in memory
    }
  }
});
```

### 3. Concurrency Handling

SQLite has limitations with concurrent writes. For production with multiple users:

- Use connection pooling with a small pool size (2-4)
- Implement retry logic for write operations
- Consider using the WAL journal mode as shown above

## Monitoring Database Health

Regularly check for database corruption:

```bash
sqlite3 database.sqlite "PRAGMA integrity_check;"
```

This command should return "ok" if the database is healthy.

---

By following these practices, you'll ensure your SQLite database remains reliable, performant, and protected against data loss.