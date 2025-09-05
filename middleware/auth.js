const jwt = require('jsonwebtoken');
const SessionService = require('../services/sessionService');
const UserService = require('../services/userService');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Verify JWT token
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Middleware to authenticate JWT token
async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Access token required',
        code: 'TOKEN_MISSING'
      });
    }
    
    // Verify JWT token
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ 
        error: 'Invalid or expired token',
        code: 'TOKEN_INVALID'
      });
    }
    
    // Check if session exists and is active
    const session = await SessionService.findByToken(token);
    if (!session) {
      return res.status(401).json({ 
        error: 'Session not found',
        code: 'SESSION_NOT_FOUND'
      });
    }
    
    if (SessionService.isExpired(session) || !session.is_active) {
      await SessionService.deactivateSession(session.id);
      return res.status(401).json({ 
        error: 'Session expired',
        code: 'SESSION_EXPIRED'
      });
    }
    
    // Get user data
    const user = await UserService.findById(decoded.userId);
    if (!user || !user.is_active) {
      return res.status(401).json({ 
        error: 'User not found or inactive',
        code: 'USER_INACTIVE'
      });
    }
    
    // Attach user and session to request
    req.user = user;
    req.session = session;
    req.token = token;
    
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ 
      error: 'Authentication failed',
      code: 'AUTH_ERROR'
    });
  }
}

// Middleware to check if user has required subscription plan
function requireSubscription(requiredPlan = 'free') {
  const planHierarchy = {
    'free': 0,
    'pro': 1,
    'premium': 2
  };
  
  return (req, res, next) => {
    const userPlan = req.user.subscription_plan || 'free';
    const userLevel = planHierarchy[userPlan] || 0;
    const requiredLevel = planHierarchy[requiredPlan] || 0;
    
    if (userLevel < requiredLevel) {
      return res.status(403).json({
        error: `${requiredPlan} subscription required`,
        code: 'SUBSCRIPTION_REQUIRED',
        current_plan: userPlan,
        required_plan: requiredPlan
      });
    }
    
    next();
  };
}

// Middleware to check daily usage limits
async function checkUsageLimit(req, res, next) {
  try {
    const UsageAnalytics = require('../models/UsageAnalytics');
    const userId = req.user.id;
    const subscriptionPlan = req.user.subscription_plan || 'free';
    const aiProvider = req.body.aiProvider || 'openrouter';
    
    const limitCheck = await UsageAnalytics.checkDailyLimit(userId, aiProvider, subscriptionPlan);
    
    if (!limitCheck.canMakeRequest) {
      return res.status(429).json({
        error: 'Daily request limit exceeded',
        code: 'LIMIT_EXCEEDED',
        usage: limitCheck.currentUsage,
        limits: limitCheck.limits,
        remaining: {
          requests: limitCheck.requestsRemaining,
          tokens: limitCheck.tokensRemaining
        }
      });
    }
    
    // Attach limit info to request for later use
    req.usageLimit = limitCheck;
    next();
  } catch (error) {
    console.error('Usage limit check error:', error);
    // Don't block the request if usage check fails
    next();
  }
}

// Optional authentication - doesn't fail if no token provided
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      req.user = null;
      return next();
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      req.user = null;
      return next();
    }
    
    const session = await UserSession.findByToken(token);
    if (!session || session.isExpired() || !session.is_active) {
      req.user = null;
      return next();
    }
    
    const user = await User.findByPk(decoded.userId);
    if (!user || !user.is_active) {
      req.user = null;
      return next();
    }
    
    req.user = user;
    req.session = session;
    req.token = token;
    
    next();
  } catch (error) {
    console.error('Optional auth error:', error);
    req.user = null;
    next();
  }
}

// Create login session
async function createSession(user, metadata = {}) {
  try {
    const payload = {
      userId: user.id,
      email: user.email,
      subscriptionPlan: user.subscription_plan
    };
    
    const token = generateToken(payload);
    
    // Create session record
    await SessionService.createSession(user.id, token, JWT_EXPIRES_IN, metadata);
    
    // Update last login
    await UserService.updateLastLogin(user.id);
    
    return {
      token,
      user: UserService.cleanUserData(user),
      expiresIn: JWT_EXPIRES_IN
    };
  } catch (error) {
    console.error('Session creation error:', error);
    throw error;
  }
}

// Logout - deactivate session
async function logout(token) {
  try {
    await SessionService.deactivateByToken(token);
    return true;
  } catch (error) {
    console.error('Logout error:', error);
    return false;
  }
}

// Logout all sessions for a user
async function logoutAll(userId, exceptToken = null) {
  try {
    const exceptTokenHash = exceptToken ? 
      require('crypto').createHash('sha256').update(exceptToken).digest('hex') : null;
    
    const revokedCount = await SessionService.revokeUserSessions(userId, exceptTokenHash);
    return revokedCount;
  } catch (error) {
    console.error('Logout all error:', error);
    return 0;
  }
}

module.exports = {
  authenticateToken,
  optionalAuth,
  requireSubscription,
  checkUsageLimit,
  generateToken,
  verifyToken,
  createSession,
  logout,
  logoutAll
};