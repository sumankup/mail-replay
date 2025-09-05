const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const UserSession = require('../models/UserSession');
const { requireSubscription } = require('../middleware/auth');
const router = express.Router();

// Validation helper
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

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    res.json({
      user: req.user.toJSON()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      error: 'Failed to get user profile',
      message: error.message
    });
  }
});

// Update user profile
router.put('/profile', [
  body('first_name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('First name must be between 1 and 100 characters'),
  body('last_name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Last name must be between 1 and 100 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
], handleValidationErrors, async (req, res) => {
  try {
    const { first_name, last_name, email } = req.body;
    const user = req.user;
    
    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          error: 'Email already in use',
          code: 'EMAIL_EXISTS'
        });
      }
      user.email = email;
      user.email_verified = false; // Reset verification if email changes
    }
    
    if (first_name !== undefined) user.first_name = first_name;
    if (last_name !== undefined) user.last_name = last_name;
    
    await user.save();
    
    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Failed to update profile',
      message: error.message
    });
  }
});

// Update user preferences
router.put('/preferences', [
  body('preferences')
    .isObject()
    .withMessage('Preferences must be an object')
], handleValidationErrors, async (req, res) => {
  try {
    const { preferences } = req.body;
    const user = req.user;
    
    // Merge with existing preferences
    const currentPreferences = user.preferences || {};
    user.preferences = { ...currentPreferences, ...preferences };
    
    await user.save();
    
    res.json({
      message: 'Preferences updated successfully',
      preferences: user.preferences
    });
    
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({
      error: 'Failed to update preferences',
      message: error.message
    });
  }
});

// Update AI API keys
router.put('/api-keys', [
  body('api_keys')
    .isObject()
    .withMessage('API keys must be an object'),
  body('api_keys.openrouter')
    .optional()
    .isString()
    .withMessage('OpenRouter API key must be a string'),
  body('api_keys.groq')
    .optional()
    .isString()
    .withMessage('Groq API key must be a string'),
  body('api_keys.huggingface')
    .optional()
    .isString()
    .withMessage('Hugging Face API key must be a string'),
  body('api_keys.openai')
    .optional()
    .isString()
    .withMessage('OpenAI API key must be a string')
], handleValidationErrors, async (req, res) => {
  try {
    const { api_keys } = req.body;
    const user = req.user;
    
    // Merge with existing API keys
    const currentKeys = user.ai_api_keys || {};
    user.ai_api_keys = { ...currentKeys, ...api_keys };
    
    await user.save();
    
    res.json({
      message: 'API keys updated successfully',
      keys_updated: Object.keys(api_keys)
    });
    
  } catch (error) {
    console.error('Update API keys error:', error);
    res.status(500).json({
      error: 'Failed to update API keys',
      message: error.message
    });
  }
});

// Get user's active sessions
router.get('/sessions', async (req, res) => {
  try {
    const sessions = await UserSession.getUserActiveSessions(req.user.id);
    
    res.json({
      sessions: sessions.map(session => ({
        id: session.id,
        created_at: session.created_at,
        expires_at: session.expires_at,
        ip_address: session.ip_address,
        user_agent: session.user_agent,
        is_current: session.token_hash === require('crypto').createHash('sha256').update(req.token).digest('hex')
      }))
    });
    
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      error: 'Failed to get sessions',
      message: error.message
    });
  }
});

// Revoke a specific session
router.delete('/sessions/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await UserSession.findOne({
      where: {
        id: sessionId,
        user_id: req.user.id,
        is_active: true
      }
    });
    
    if (!session) {
      return res.status(404).json({
        error: 'Session not found',
        code: 'SESSION_NOT_FOUND'
      });
    }
    
    await session.deactivate();
    
    res.json({
      message: 'Session revoked successfully'
    });
    
  } catch (error) {
    console.error('Revoke session error:', error);
    res.status(500).json({
      error: 'Failed to revoke session',
      message: error.message
    });
  }
});

// Change password
router.put('/password', [
  body('current_password')
    .notEmpty()
    .withMessage('Current password is required'),
  body('new_password')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character')
], handleValidationErrors, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const user = req.user;
    
    // Verify current password
    const isValidPassword = await user.validatePassword(current_password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Current password is incorrect',
        code: 'INVALID_PASSWORD'
      });
    }
    
    // Hash new password
    user.password_hash = await User.hashPassword(new_password);
    await user.save();
    
    // Revoke all other sessions for security
    const { logoutAll } = require('../middleware/auth');
    await logoutAll(user.id, req.token);
    
    res.json({
      message: 'Password changed successfully',
      note: 'All other sessions have been logged out for security'
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      error: 'Failed to change password',
      message: error.message
    });
  }
});

// Delete account
router.delete('/account', [
  body('password')
    .notEmpty()
    .withMessage('Password is required to delete account'),
  body('confirmation')
    .equals('DELETE')
    .withMessage('Please type DELETE to confirm account deletion')
], handleValidationErrors, async (req, res) => {
  try {
    const { password } = req.body;
    const user = req.user;
    
    // Verify password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Password is incorrect',
        code: 'INVALID_PASSWORD'
      });
    }
    
    // Deactivate user instead of hard delete (for data integrity)
    user.is_active = false;
    user.email = `deleted_${Date.now()}_${user.email}`; // Prevent email conflicts
    await user.save();
    
    // Revoke all sessions
    const { logoutAll } = require('../middleware/auth');
    await logoutAll(user.id);
    
    res.json({
      message: 'Account deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      error: 'Failed to delete account',
      message: error.message
    });
  }
});

// Upgrade subscription (placeholder)
router.post('/upgrade', requireSubscription('free'), async (req, res) => {
  try {
    // TODO: Implement payment processing
    // This would integrate with Stripe, PayPal, or other payment providers
    
    res.json({
      message: 'Subscription upgrade functionality not yet implemented',
      status: 'coming_soon',
      current_plan: req.user.subscription_plan
    });
    
  } catch (error) {
    console.error('Upgrade subscription error:', error);
    res.status(500).json({
      error: 'Failed to upgrade subscription',
      message: error.message
    });
  }
});

module.exports = router;