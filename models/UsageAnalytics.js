const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const UsageAnalytics = sequelize.define('UsageAnalytics', {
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
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  requests_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  tokens_used: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  ai_provider: {
    type: DataTypes.STRING(50),
    allowNull: true,
    validate: {
      isIn: [['openrouter', 'groq', 'huggingface', 'openai', 'mock']]
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'usage_analytics',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'date', 'ai_provider']
    }
  ]
});

// Static methods
UsageAnalytics.recordUsage = async function(userId, aiProvider, tokensUsed = 0) {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  
  try {
    // Try to find existing record for today
    const [record, created] = await this.findOrCreate({
      where: {
        user_id: userId,
        date: today,
        ai_provider: aiProvider
      },
      defaults: {
        requests_count: 1,
        tokens_used: tokensUsed
      }
    });
    
    // If record already exists, increment the counters
    if (!created) {
      await record.increment({
        requests_count: 1,
        tokens_used: tokensUsed
      });
    }
    
    return record;
  } catch (error) {
    console.error('Error recording usage analytics:', error);
    throw error;
  }
};

UsageAnalytics.getUserUsage = async function(userId, options = {}) {
  const {
    startDate = null,
    endDate = null,
    aiProvider = null,
    limit = 30
  } = options;
  
  const whereClause = { user_id: userId };
  
  if (startDate && endDate) {
    whereClause.date = {
      [sequelize.Sequelize.Op.between]: [startDate, endDate]
    };
  } else if (startDate) {
    whereClause.date = {
      [sequelize.Sequelize.Op.gte]: startDate
    };
  } else if (endDate) {
    whereClause.date = {
      [sequelize.Sequelize.Op.lte]: endDate
    };
  }
  
  if (aiProvider) {
    whereClause.ai_provider = aiProvider;
  }
  
  return await this.findAll({
    where: whereClause,
    order: [['date', 'DESC']],
    limit
  });
};

UsageAnalytics.getUserDailyLimits = async function(userId) {
  const today = new Date().toISOString().split('T')[0];
  
  const todayUsage = await this.findAll({
    where: {
      user_id: userId,
      date: today
    },
    attributes: [
      'ai_provider',
      [sequelize.fn('SUM', sequelize.col('requests_count')), 'total_requests'],
      [sequelize.fn('SUM', sequelize.col('tokens_used')), 'total_tokens']
    ],
    group: ['ai_provider'],
    raw: true
  });
  
  // Define daily limits based on subscription plan
  const limits = {
    free: {
      requests: 10,
      tokens: 50000
    },
    pro: {
      requests: 100,
      tokens: 500000
    },
    premium: {
      requests: 1000,
      tokens: 2000000
    }
  };
  
  return {
    usage: todayUsage,
    limits
  };
};

UsageAnalytics.getUsageSummary = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split('T')[0];
  
  const summary = await this.findAll({
    where: {
      user_id: userId,
      date: {
        [sequelize.Sequelize.Op.gte]: startDateStr
      }
    },
    attributes: [
      'ai_provider',
      [sequelize.fn('SUM', sequelize.col('requests_count')), 'total_requests'],
      [sequelize.fn('SUM', sequelize.col('tokens_used')), 'total_tokens'],
      [sequelize.fn('COUNT', sequelize.col('date')), 'active_days']
    ],
    group: ['ai_provider'],
    raw: true
  });
  
  // Calculate overall totals
  const totals = summary.reduce((acc, curr) => {
    acc.requests += parseInt(curr.total_requests) || 0;
    acc.tokens += parseInt(curr.total_tokens) || 0;
    return acc;
  }, { requests: 0, tokens: 0 });
  
  return {
    period_days: days,
    by_provider: summary,
    totals
  };
};

UsageAnalytics.checkDailyLimit = async function(userId, aiProvider, subscriptionPlan = 'free') {
  const today = new Date().toISOString().split('T')[0];
  
  const todayUsage = await this.findOne({
    where: {
      user_id: userId,
      date: today,
      ai_provider: aiProvider
    }
  });
  
  const limits = {
    free: { requests: 10, tokens: 50000 },
    pro: { requests: 100, tokens: 500000 },
    premium: { requests: 1000, tokens: 2000000 }
  };
  
  const userLimits = limits[subscriptionPlan] || limits.free;
  const currentUsage = {
    requests: todayUsage ? todayUsage.requests_count : 0,
    tokens: todayUsage ? todayUsage.tokens_used : 0
  };
  
  return {
    canMakeRequest: currentUsage.requests < userLimits.requests,
    requestsRemaining: Math.max(0, userLimits.requests - currentUsage.requests),
    tokensRemaining: Math.max(0, userLimits.tokens - currentUsage.tokens),
    currentUsage,
    limits: userLimits
  };
};

module.exports = UsageAnalytics;