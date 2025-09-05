const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');

// Database configuration
let sequelize;

// SQLite is the only database option now
console.log('Using SQLite database');

// Configure SQLite database
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'mailmuse.db');
sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: DB_PATH,
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// Test database connection
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    return true;
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    return false;
  }
}

// Initialize database and models
async function initializeDatabase() {
  // Test database connection
  const isConnected = await testConnection();
  if (!isConnected) {
    console.error('❌ Failed to connect to the database. Please check your database configuration.');
    process.exit(1);
  }
  
  console.log('✅ Database connection successful');
  
  // Sync database models
  try {
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✅ Database models synchronized');
  } catch (error) {
    console.error('❌ Failed to sync database models:', error);
    process.exit(1);
  }
  
  // Setup default tones
  await setupDefaultTones();
  
  console.log('🎉 Database initialization completed!');
  return { sequelize, connectionType: 'SQLITE' };
}

// Setup default tones
async function setupDefaultTones() {
  try {
    const CustomTone = require('../models/CustomTone');
    
    // Default tones
    const defaultTones = [
      {
        name: 'Friendly',
        description: 'Warm and approachable tone',
        tone_config: JSON.stringify({
          style: 'friendly',
          formality: 'casual',
          length: 'medium'
        }),
        is_default: true
      },
      {
        name: 'Concise',
        description: 'Brief and to-the-point',
        tone_config: JSON.stringify({
          style: 'direct',
          formality: 'neutral',
          length: 'short'
        }),
        is_default: true
      },
      {
        name: 'Empathetic',
        description: 'Understanding and compassionate',
        tone_config: JSON.stringify({
          style: 'empathetic',
          formality: 'warm',
          length: 'medium'
        }),
        is_default: true
      }
    ];
    
    // Create default tones if they don't exist
    for (const tone of defaultTones) {
      const [toneRecord, created] = await CustomTone.findOrCreate({
        where: { name: tone.name, user_id: null },
        defaults: tone
      });
      
      if (created) {
        console.log(`Created default tone: ${tone.name}`);
      }
    }
    
    console.log('Default tones created successfully.');
  } catch (error) {
    console.error('Error setting up default tones:', error);
  }
}

// Close database connection
async function closeDatabase() {
  try {
    await sequelize.close();
    console.log('Database connection closed.');
  } catch (error) {
    console.error('Error closing database connection:', error);
  }
}

module.exports = {
  sequelize,
  testConnection,
  initializeDatabase,
  closeDatabase,
  get connectionType() {
    return 'SQLITE';
  }
};