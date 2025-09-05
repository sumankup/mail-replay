const express = require('express');
const { body, validationResult } = require('express-validator');
const UserService = require('../services/userService');
const { createSession, logout, logoutAll, authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  body('first_name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('First name must be between 1 and 100 characters'),
  body('last_name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Last name must be between 1 and 100 characters')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Helper function to handle validation errors
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
}

// Register new user
router.post('/register', registerValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, password, first_name, last_name } = req.body;
    
    // Check if user already exists
    const existingUser = await UserService.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists',
        code: 'USER_EXISTS'
      });
    }
    
    // Create new user
    const user = await UserService.createUser({
      email,
      password,
      first_name,
      last_name
    });
    
    // Create session
    const sessionData = await createSession(user, {
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    });
    
    res.status(201).json({
      message: 'User registered successfully',
      ...sessionData
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: error.message
    });
  }
});

// Login user
router.post('/login', loginValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, password, remember_me = false } = req.body;
    
    // Find user by email
    const user = await UserService.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        error: 'Account is deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }
    
    // Validate password
    const isValidPassword = await UserService.validatePassword(user, password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    // Create session
    const sessionData = await createSession(user, {
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    });
    
    res.json({
      message: 'Login successful',
      ...sessionData
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: error.message
    });
  }
});

// Logout user (current session)
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    const success = await logout(req.token);
    
    if (success) {
      res.json({ message: 'Logout successful' });
    } else {
      res.status(500).json({ error: 'Logout failed' });
    }
    
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      error: 'Logout failed',
      message: error.message
    });
  }
});

// Logout all sessions
router.post('/logout-all', authenticateToken, async (req, res) => {
  try {
    const revokedCount = await logoutAll(req.user.id, req.token);
    
    res.json({
      message: 'All sessions logged out successfully',
      revoked_sessions: revokedCount
    });
    
  } catch (error) {
    console.error('Logout all error:', error);
    res.status(500).json({
      error: 'Logout all failed',
      message: error.message
    });
  }
});

// Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user.toJSON(),
      session: {
        created_at: req.session.created_at,
        expires_at: req.session.expires_at
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      error: 'Failed to get user profile',
      message: error.message
    });
  }
});

// Refresh token
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    // Deactivate current session
    await logout(req.token);
    
    // Create new session
    const sessionData = await createSession(req.user, {
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    });
    
    res.json({
      message: 'Token refreshed successfully',
      ...sessionData
    });
    
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      error: 'Token refresh failed',
      message: error.message
    });
  }
});

// Check if email exists (for registration form)
router.post('/check-email', [
  body('email').isEmail().normalizeEmail()
], handleValidationErrors, async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findByEmail(email);
    
    res.json({
      exists: !!user,
      available: !user
    });
    
  } catch (error) {
    console.error('Email check error:', error);
    res.status(500).json({
      error: 'Email check failed',
      message: error.message
    });
  }
});

// Password reset request (placeholder for future implementation)
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail()
], handleValidationErrors, async (req, res) => {
  try {
    // TODO: Implement password reset functionality
    // This would typically involve:
    // 1. Generate reset token
    // 2. Send email with reset link
    // 3. Store token with expiration
    
    res.json({
      message: 'Password reset functionality not yet implemented',
      status: 'coming_soon'
    });
    
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({
      error: 'Password reset failed',
      message: error.message
    });
  }
});

module.exports = router;