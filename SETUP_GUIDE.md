# MailMuse AI - Complete Setup Guide

## Prerequisites

### 1. Install Node.js

You need Node.js installed to run the backend server. Choose one of these methods:

#### Option A: Using Homebrew (Recommended for macOS)
```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Verify installation
node --version
npm --version
```

#### Option B: Using Node Version Manager (nvm)
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal or source your profile
source ~/.zshrc  # or ~/.bashrc

# Install latest Node.js LTS
nvm install --lts
nvm use --lts
```

#### Option C: Direct Download
Download from [nodejs.org](https://nodejs.org/) and install the LTS version.

## 2. Environment Configuration

### Configure Environment
Create a `.env` file in the project root with the following content:

```env
# Set a strong JWT secret
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# AI Provider Configuration
# Add your API keys for the AI providers you want to use
# See AI_CONFIG section in README.md for more details
```

## 3. Installation & Testing

### Install Dependencies
```bash
npm install
```

### Test Database Connection
The application uses SQLite as its database, which requires no additional setup. The database file is automatically created in the project directory.

```bash
# Start the server to initialize the database
npm start
```

Expected output:
```
🔍 Testing Database Connections...
================================

📋 Environment Check:
- NODE_ENV: development
- Database Type: SQLITE

🔗 Testing Sequelize Connection:
- Sequelize: ✅ Connected

================================
✨ Database connection test completed!
```

### Start the Server
```bash
npm start
```

### Test Health Endpoint
Open another terminal and test:
```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-XX...",
  "version": "1.0.0",
  "database": {
    "type": "SQLITE",
    "sequelize_connected": true
  },
  "environment": "development"
}
```

## 4. Database Schema Setup

Once the server starts, the application will automatically:
1. Create the SQLite database file if it doesn't exist
2. Create necessary tables using Sequelize models
3. Set up default email tones
4. Configure proper indexes and relationships

## 5. Frontend Integration

The frontend is already configured and running on `http://localhost:8000`. Once the backend is running on `http://localhost:3001`, the frontend will automatically connect to the API endpoints.

## 6. API Endpoints

Once running, these endpoints will be available:

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - Logout current session
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/profile` - Get user profile

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/preferences` - Update preferences
- `GET /api/users/sessions` - Get active sessions

### Email Tones
- `GET /api/tones` - Get all available tones
- `POST /api/tones` - Create custom tone
- `PUT /api/tones/:id` - Update custom tone
- `DELETE /api/tones/:id` - Delete custom tone

### AI Generation
- `POST /api/ai/generate` - Generate email response
- `GET /api/ai/providers` - Get available AI providers
- `GET /api/ai/usage` - Get usage statistics

### Response History
- `GET /api/history` - Get response history
- `POST /api/history` - Save response
- `PUT /api/history/:id/rating` - Rate response
- `DELETE /api/history/:id` - Delete response

## 7. Troubleshooting

### Common Issues

1. **"npm: command not found"**
   - Install Node.js using one of the methods above

2. **Database connection failed**
   - Check if the SQLite database file has proper permissions
   - Verify the application has write access to the project directory
   - Check for disk space issues

3. **"Module not found" errors**
   - Run `npm install` to install dependencies

4. **Port already in use**
   - Change the PORT in `.env` file
   - Or kill the process using the port: `lsof -ti:3001 | xargs kill`

5. **CORS errors**
   - Ensure frontend is running on `http://localhost:8000`
   - Check CORS configuration in `server.js`

### Getting Help

- Check the console logs for detailed error messages
- Verify all environment variables are set correctly
- Check file permissions if database operations fail

## 8. Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in your environment
2. Use strong, unique values for all secrets
3. Configure proper CORS origins
4. Set up SSL/TLS certificates
5. Configure rate limiting appropriately
6. Set up monitoring and logging
7. Implement a SQLite database backup strategy
8. Consider file permissions for the SQLite database file

---

🎉 **You're all set!** Your MailMuse AI application should now be running with SQLite database.