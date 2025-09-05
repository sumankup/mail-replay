const crypto = require('crypto');
const UserSession = require('../models/UserSession');
const { Op } = require('sequelize');

class SessionService {
  // Create a new session
  static async createSession(userId, token, expiresIn, metadata = {}) {
    try {
      // Calculate expiration date
      const expiresAt = new Date();
      if (expiresIn.includes('d')) {
        const days = parseInt(expiresIn.replace('d', ''));
        expiresAt.setDate(expiresAt.getDate() + days);
      } else if (expiresIn.includes('h')) {
        const hours = parseInt(expiresIn.replace('h', ''));
        expiresAt.setHours(expiresAt.getHours() + hours);
      } else {
        // Default to 7 days
        expiresAt.setDate(expiresAt.getDate() + 7);
      }
      
      // Hash the token for storage
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      
      const session = await UserSession.create({
        user_id: userId,
        token_hash: tokenHash,
        expires_at: expiresAt,
        ip_address: metadata.ip_address || null,
        user_agent: metadata.user_agent || null,
        is_active: true
      });
      
      return session;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  }
  
  // Find session by token
  static async findByToken(token) {
    try {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      
      const session = await UserSession.findOne({
        where: {
          token_hash: tokenHash,
          is_active: true
        }
      });
      
      return session;
    } catch (error) {
      console.error('Error finding session by token:', error);
      return null;
    }
  }
  
  // Check if session is expired
  static isExpired(session) {
    if (!session || !session.expires_at) return true;
    return new Date(session.expires_at) < new Date();
  }
  
  // Deactivate a session
  static async deactivateSession(sessionId) {
    try {
      const session = await UserSession.findByPk(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }
      
      session.is_active = false;
      await session.save();
      
      return session;
    } catch (error) {
      console.error('Error deactivating session:', error);
      throw error;
    }
  }
  
  // Deactivate session by token
  static async deactivateByToken(token) {
    try {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      
      const session = await UserSession.findOne({
        where: { token_hash: tokenHash }
      });
      
      if (!session) {
        throw new Error('Session not found');
      }
      
      session.is_active = false;
      await session.save();
      
      return session;
    } catch (error) {
      console.error('Error deactivating session by token:', error);
      throw error;
    }
  }
  
  // Revoke all sessions for a user
  static async revokeUserSessions(userId, exceptTokenHash = null) {
    try {
      const whereClause = {
        user_id: userId,
        is_active: true
      };
      
      if (exceptTokenHash) {
        whereClause.token_hash = { [Op.ne]: exceptTokenHash };
      }
      
      const result = await UserSession.update(
        { is_active: false },
        { where: whereClause }
      );
      
      return result[0]; // Returns number of affected rows
    } catch (error) {
      console.error('Error revoking user sessions:', error);
      return 0;
    }
  }
  
  // Clean up expired sessions
  static async cleanupExpiredSessions() {
    try {
      const result = await UserSession.update(
        { is_active: false },
        { 
          where: {
            expires_at: { [Op.lt]: new Date() },
            is_active: true
          }
        }
      );
      
      return result[0]; // Returns number of affected rows
    } catch (error) {
      console.error('Error cleaning up expired sessions:', error);
      return 0;
    }
  }
  
  // Get active sessions for a user
  static async getUserSessions(userId) {
    try {
      const sessions = await UserSession.findAll({
        where: {
          user_id: userId,
          is_active: true
        },
        order: [['created_at', 'DESC']]
      });
      
      return sessions;
    } catch (error) {
      console.error('Error getting user sessions:', error);
      return [];
    }
  }
}

module.exports = SessionService;