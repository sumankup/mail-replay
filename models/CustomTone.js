const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CustomTone = sequelize.define('CustomTone', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true, // null for system default tones
    references: {
      model: 'users',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tone_config: {
    type: DataTypes.TEXT,
    allowNull: false,
    get() {
      const rawValue = this.getDataValue('tone_config');
      if (!rawValue) return {};
      try {
        return JSON.parse(rawValue);
      } catch (error) {
        console.error('Error parsing tone config:', error);
        return {};
      }
    },
    set(value) {
      if (value && typeof value === 'object') {
        this.setDataValue('tone_config', JSON.stringify(value));
      } else {
        this.setDataValue('tone_config', '{}');
      }
    }
  },
  is_default: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  usage_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'custom_tones',
  timestamps: false,
  hooks: {
    beforeUpdate: (tone) => {
      tone.updated_at = new Date();
    }
  }
});

// Instance methods
CustomTone.prototype.incrementUsage = async function() {
  this.usage_count += 1;
  await this.save();
};

// Static methods
CustomTone.getDefaultTones = async function() {
  return await this.findAll({
    where: {
      user_id: null,
      is_default: true
    },
    order: [['name', 'ASC']]
  });
};

CustomTone.getUserTones = async function(userId) {
  return await this.findAll({
    where: {
      user_id: userId
    },
    order: [['usage_count', 'DESC'], ['name', 'ASC']]
  });
};

CustomTone.getAllTonesForUser = async function(userId) {
  const [defaultTones, userTones] = await Promise.all([
    this.getDefaultTones(),
    this.getUserTones(userId)
  ]);
  
  return {
    default: defaultTones,
    custom: userTones
  };
};

module.exports = CustomTone;