const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const crypto = require('crypto');

const UserSession = sequelize.define('UserSession', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  token_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  ip_address: {
    type: DataTypes.STRING(45),
    allowNull: true
  },
  user_agent: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'user_sessions',
  timestamps: false
});

// Instance methods
UserSession.prototype.isExpired = function() {
  return new Date() > this.expires_at;
};

UserSession.prototype.deactivate = async function() {
  this.is_active = false;
  await this.save();
};

// Static methods
UserSession.createSession = async function(userId, token, expiresIn = '7d', metadata = {}) {
  const { ip_address, user_agent } = metadata;
  
  // Calculate expiration date
  const expiresAt = new Date();
  const duration = this.parseDuration(expiresIn);
  expiresAt.setTime(expiresAt.getTime() + duration);
  
  // Hash the token for storage
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  
  return await this.create({
    user_id: userId,
    token_hash: tokenHash,
    expires_at: expiresAt,
    ip_address,
    user_agent
  });
};

UserSession.findByToken = async function(token) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  
  return await this.findOne({
    where: {
      token_hash: tokenHash,
      is_active: true
    },
    include: [
      {
        model: require('./User'),
        as: 'user',
        attributes: { exclude: ['password_hash'] }
      }
    ]
  });
};

UserSession.cleanupExpired = async function() {
  const expiredCount = await this.update(
    { is_active: false },
    {
      where: {
        expires_at: {
          [sequelize.Sequelize.Op.lt]: new Date()
        },
        is_active: true
      }
    }
  );
  
  console.log(`Deactivated ${expiredCount[0]} expired sessions`);
  return expiredCount[0];
};

UserSession.revokeUserSessions = async function(userId, exceptTokenHash = null) {
  const whereClause = {
    user_id: userId,
    is_active: true
  };
  
  if (exceptTokenHash) {
    whereClause.token_hash = {
      [sequelize.Sequelize.Op.ne]: exceptTokenHash
    };
  }
  
  const revokedCount = await this.update(
    { is_active: false },
    { where: whereClause }
  );
  
  return revokedCount[0];
};

UserSession.getUserActiveSessions = async function(userId) {
  return await this.findAll({
    where: {
      user_id: userId,
      is_active: true,
      expires_at: {
        [sequelize.Sequelize.Op.gt]: new Date()
      }
    },
    order: [['created_at', 'DESC']],
    attributes: ['id', 'created_at', 'expires_at', 'ip_address', 'user_agent']
  });
};

// Helper method to parse duration strings like '7d', '24h', '30m'
UserSession.parseDuration = function(duration) {
  const units = {
    's': 1000,
    'm': 60 * 1000,
    'h': 60 * 60 * 1000,
    'd': 24 * 60 * 60 * 1000
  };
  
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) {
    throw new Error('Invalid duration format. Use format like "7d", "24h", "30m"');
  }
  
  const [, amount, unit] = match;
  return parseInt(amount) * units[unit];
};

module.exports = UserSession;