const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  first_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  last_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  subscription_plan: {
    type: DataTypes.STRING(50),
    defaultValue: 'free',
    validate: {
      isIn: [['free', 'pro', 'premium']]
    }
  },
  ai_api_keys: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('ai_api_keys');
      if (!rawValue) return {};
      try {
        const decrypted = this.decrypt(rawValue);
        return JSON.parse(decrypted);
      } catch (error) {
        console.error('Error decrypting API keys:', error);
        return {};
      }
    },
    set(value) {
      if (value && typeof value === 'object') {
        const encrypted = this.encrypt(JSON.stringify(value));
        this.setDataValue('ai_api_keys', encrypted);
      } else {
        this.setDataValue('ai_api_keys', null);
      }
    }
  },
  preferences: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('preferences');
      if (!rawValue) return {};
      try {
        return JSON.parse(rawValue);
      } catch (error) {
        return {};
      }
    },
    set(value) {
      if (value && typeof value === 'object') {
        this.setDataValue('preferences', JSON.stringify(value));
      } else {
        this.setDataValue('preferences', null);
      }
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  last_login: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  email_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  verification_token: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'users',
  timestamps: false,
  hooks: {
    beforeUpdate: (user) => {
      user.updated_at = new Date();
    }
  }
});

// Instance methods
User.prototype.validatePassword = async function(password) {
  return await bcrypt.compare(password, this.password_hash);
};

User.prototype.generateVerificationToken = function() {
  this.verification_token = crypto.randomBytes(32).toString('hex');
  return this.verification_token;
};

User.prototype.encrypt = function(text) {
  const algorithm = 'aes-256-cbc';
  const key = process.env.ENCRYPTION_KEY || 'default-key-change-in-production-32';
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipher(algorithm, key);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
};

User.prototype.decrypt = function(encryptedText) {
  const algorithm = 'aes-256-cbc';
  const key = process.env.ENCRYPTION_KEY || 'default-key-change-in-production-32';
  
  const textParts = encryptedText.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encrypted = textParts.join(':');
  
  const decipher = crypto.createDecipher(algorithm, key);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

User.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password_hash;
  delete values.verification_token;
  return values;
};

// Static methods
User.hashPassword = async function(password) {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

User.findByEmail = async function(email) {
  return await this.findOne({ where: { email: email.toLowerCase() } });
};

User.createUser = async function(userData) {
  const { email, password, first_name, last_name } = userData;
  
  // Check if user already exists
  const existingUser = await this.findByEmail(email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }
  
  // Hash password
  const password_hash = await this.hashPassword(password);
  
  // Create user
  const user = await this.create({
    email: email.toLowerCase(),
    password_hash,
    first_name,
    last_name,
    verification_token: crypto.randomBytes(32).toString('hex')
  });
  
  return user;
};

module.exports = User;