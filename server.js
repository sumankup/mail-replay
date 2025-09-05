const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const tonesRoutes = require('./routes/tones');
const historyRoutes = require('./routes/history');
const aiRoutes = require('./routes/ai');
const { initializeDatabase, connectionType } = require('./config/database');
const { authenticateToken } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com", "data:"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.openrouter.ai", "https://api.groq.com", "https://api-inference.huggingface.co", "https://api.openai.com"]
    }
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:8000', 'http://127.0.0.1:8000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth requests per windowMs
  message: 'Too many authentication attempts, please try again later.'
});
app.use('/api/auth/', authLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined'));

// Serve static files from the root directory
app.use(express.static(path.join(__dirname)));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/tones', authenticateToken, tonesRoutes);
app.use('/api/history', authenticateToken, historyRoutes);
app.use('/api/ai', authenticateToken, aiRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const health = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      database: {
        type: connectionType,
        sequelize_connected: false
      },
      environment: process.env.NODE_ENV || 'development'
    };

    // Test Sequelize connection
    try {
      const { testConnection } = require('./config/database');
      health.database.sequelize_connected = await testConnection();
    } catch (error) {
      health.database.sequelize_connected = false;
    }

    // Determine overall status
    if (!health.database.sequelize_connected) {
      health.status = 'ERROR';
      return res.status(503).json(health);
    }

    res.json(health);
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Serve the main application
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.message
    });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token'
    });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expired'
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  if (req.originalUrl.startsWith('/api/')) {
    res.status(404).json({ error: 'API endpoint not found' });
  } else {
    res.sendFile(path.join(__dirname, 'index.html'));
  }
});

// Initialize database and start server
async function startServer() {
  try {
    console.log('🚀 Starting MailMuse AI Server...');
    console.log(`📊 Database Type: ${connectionType}`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
    
    // Initialize database
    console.log('🗄️  Initializing database...');
    try {
      await initializeDatabase();
      console.log('✅ Database initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize database:', error);
      throw error;
    }
    
    app.listen(PORT, () => {
      console.log('\n🎉 MailMuse AI Server is running!');
      console.log(`📍 Server URL: http://localhost:${PORT}`);
      console.log(`🌐 Frontend URL: http://localhost:${PORT}`);
      console.log(`🔌 API Base URL: http://localhost:${PORT}/api`);
      console.log(`💾 Database: ${connectionType.toUpperCase()}`);
      console.log('\n📚 Available endpoints:');
      console.log('  • POST /api/auth/register - User registration');
      console.log('  • POST /api/auth/login - User login');
      console.log('  • GET  /api/users/profile - User profile');
      console.log('  • GET  /api/tones - Custom tones');
      console.log('  • POST /api/ai/generate - Generate email response');
      console.log('  • GET  /api/history - Response history');
      console.log('  • GET  /api/health - Health check');
      console.log('\n🔧 To get started:');
      console.log('  1. Copy .env.example to .env');
      console.log('  2. Set up your AI provider API keys');
      console.log('  3. Visit http://localhost:' + PORT + ' to use the app');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    console.error('\n🔧 Troubleshooting:');
    console.error('  • Check your .env file configuration');
    console.log('  • Verify database file path is accessible');
    console.error('  • Check network connectivity');
    process.exit(1);
  }
}

startServer();

module.exports = app;