const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ResponseHistory = sequelize.define('ResponseHistory', {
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
  original_email: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  generated_response: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  tone_used: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  custom_tone_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'custom_tones',
      key: 'id'
    }
  },
  ai_provider: {
    type: DataTypes.STRING(50),
    allowNull: true,
    validate: {
      isIn: [['openrouter', 'groq', 'huggingface', 'openai', 'mock']]
    }
  },
  model_used: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  response_time_ms: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  tokens_used: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  user_rating: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    }
  },
  user_feedback: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_exported: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'response_history',
  timestamps: false
});

// Instance methods
ResponseHistory.prototype.addRating = async function(rating, feedback = null) {
  this.user_rating = rating;
  if (feedback) {
    this.user_feedback = feedback;
  }
  await this.save();
};

ResponseHistory.prototype.markAsExported = async function() {
  this.is_exported = true;
  await this.save();
};

// Static methods
ResponseHistory.getUserHistory = async function(userId, options = {}) {
  const {
    limit = 50,
    offset = 0,
    startDate = null,
    endDate = null,
    aiProvider = null
  } = options;

  const whereClause = { user_id: userId };
  
  if (startDate && endDate) {
    whereClause.created_at = {
      [sequelize.Sequelize.Op.between]: [startDate, endDate]
    };
  }
  
  if (aiProvider) {
    whereClause.ai_provider = aiProvider;
  }

  return await this.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: require('./CustomTone'),
        as: 'customTone',
        required: false
      }
    ],
    order: [['created_at', 'DESC']],
    limit,
    offset
  });
};

ResponseHistory.getUsageStats = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const stats = await this.findAll({
    where: {
      user_id: userId,
      created_at: {
        [sequelize.Sequelize.Op.gte]: startDate
      }
    },
    attributes: [
      'ai_provider',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('SUM', sequelize.col('tokens_used')), 'total_tokens'],
      [sequelize.fn('AVG', sequelize.col('response_time_ms')), 'avg_response_time'],
      [sequelize.fn('AVG', sequelize.col('user_rating')), 'avg_rating']
    ],
    group: ['ai_provider'],
    raw: true
  });

  return stats;
};

ResponseHistory.createEntry = async function(data) {
  const {
    userId,
    originalEmail,
    generatedResponse,
    toneUsed,
    customToneId,
    aiProvider,
    modelUsed,
    responseTimeMs,
    tokensUsed
  } = data;

  return await this.create({
    user_id: userId,
    original_email: originalEmail,
    generated_response: generatedResponse,
    tone_used: toneUsed,
    custom_tone_id: customToneId,
    ai_provider: aiProvider,
    model_used: modelUsed,
    response_time_ms: responseTimeMs,
    tokens_used: tokensUsed
  });
};

module.exports = ResponseHistory;