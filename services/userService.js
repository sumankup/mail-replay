require('dotenv').config();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');

class UserService {
  // Create a new user
  static async createUser(userData) {
    try {
      const { email, password, first_name, last_name } = userData;
      
      // Hash password
      const password_hash = await bcrypt.hash(password, 12);
      
      // Generate verification token
      const verification_token = crypto.randomBytes(32).toString('hex');
      
      // Create user with Sequelize
      const user = await User.create({
        email,
        password_hash,
        first_name,
        last_name,
        verification_token,
        subscription_plan: 'free',
        is_active: true,
        email_verified: false
      });
      
      return user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }
  
  // Find user by email
  static async findByEmail(email) {
    try {
      const user = await User.findOne({
        where: { email }
      });
      
      return user;
    } catch (error) {
      console.error('Error finding user by email:', error);
      return null;
    }
  }
  
  // Find user by ID
  static async findById(id) {
    try {
      const user = await User.findByPk(id);
      return user;
    } catch (error) {
      console.error('Error finding user by ID:', error);
      return null;
    }
  }
  
  // Validate password
  static async validatePassword(user, password) {
    try {
      return await bcrypt.compare(password, user.password_hash);
    } catch (error) {
      console.error('Error validating password:', error);
      return false;
    }
  }
  
  // Update user
  static async updateUser(id, updates) {
    try {
      const user = await User.findByPk(id);
      if (!user) {
        throw new Error('User not found');
      }
      
      await user.update(updates);
      return user;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }
  
  // Update last login
  static async updateLastLogin(id) {
    try {
      return await this.updateUser(id, {
        last_login: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating last login:', error);
      throw error;
    }
  }
  
  // Hash password (utility method)
  static async hashPassword(password) {
    return await bcrypt.hash(password, 12);
  }
  
  // Generate verification token
  static generateVerificationToken() {
    return crypto.randomBytes(32).toString('hex');
  }
  
  // Clean user data for JSON response (remove sensitive fields)
  static cleanUserData(user) {
    if (!user) return null;
    
    const { password_hash, verification_token, ...cleanUser } = user;
    return cleanUser;
  }
  
  // Encrypt sensitive data
  static encrypt(text) {
    try {
      const algorithm = 'aes-256-cbc';
      const key = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipher(algorithm, key);
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      return iv.toString('hex') + ':' + encrypted;
    } catch (error) {
      console.error('Encryption error:', error);
      return text;
    }
  }
  
  // Decrypt sensitive data
  static decrypt(encryptedText) {
    try {
      const algorithm = 'aes-256-cbc';
      const key = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
      const textParts = encryptedText.split(':');
      const iv = Buffer.from(textParts.shift(), 'hex');
      const encrypted = textParts.join(':');
      const decipher = crypto.createDecipher(algorithm, key);
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      return encryptedText;
    }
  }
}

module.exports = UserService;