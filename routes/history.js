const express = require('express');
const { query, body, validationResult } = require('express-validator');
const ResponseHistory = require('../models/ResponseHistory');
const { checkUsageLimit } = require('../middleware/auth');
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

// Get user's response history with pagination and filtering
router.get('/', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('tone')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Tone filter cannot be empty'),
  query('provider')
    .optional()
    .isIn(['openrouter', 'groq', 'huggingface', 'openai'])
    .withMessage('Invalid AI provider'),
  query('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Search query cannot be empty')
], handleValidationErrors, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      tone,
      provider,
      rating,
      search
    } = req.query;
    
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      filters: {}
    };
    
    // Add filters
    if (tone) options.filters.tone_used = tone;
    if (provider) options.filters.ai_provider = provider;
    if (rating) options.filters.user_rating = parseInt(rating);
    if (search) options.filters.search = search;
    
    const history = await ResponseHistory.getUserHistory(req.user.id, options);
    
    res.json({
      history: history.responses,
      pagination: {
        current_page: history.currentPage,
        total_pages: history.totalPages,
        total_count: history.totalCount,
        has_next: history.hasNext,
        has_prev: history.hasPrev
      },
      filters_applied: options.filters
    });
    
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      error: 'Failed to get response history',
      message: error.message
    });
  }
});

// Get specific response by ID
router.get('/:responseId', async (req, res) => {
  try {
    const { responseId } = req.params;
    
    const response = await ResponseHistory.findOne({
      where: {
        id: responseId,
        user_id: req.user.id
      }
    });
    
    if (!response) {
      return res.status(404).json({
        error: 'Response not found',
        code: 'RESPONSE_NOT_FOUND'
      });
    }
    
    res.json({
      response: response.toJSON()
    });
    
  } catch (error) {
    console.error('Get response error:', error);
    res.status(500).json({
      error: 'Failed to get response',
      message: error.message
    });
  }
});

// Create new response history entry
router.post('/', checkUsageLimit, [
  body('original_email')
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Original email must be between 1 and 10000 characters'),
  body('generated_response')
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('Generated response must be between 1 and 10000 characters'),
  body('tone_used')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Tone used must be specified'),
  body('ai_provider')
    .isIn(['openrouter', 'groq', 'huggingface', 'openai'])
    .withMessage('Invalid AI provider'),
  body('model_used')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Model name must be less than 100 characters'),
  body('tokens_used')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Tokens used must be a non-negative integer'),
  body('response_time_ms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Response time must be a non-negative integer')
], handleValidationErrors, async (req, res) => {
  try {
    const {
      original_email,
      generated_response,
      tone_used,
      ai_provider,
      model_used,
      tokens_used,
      response_time_ms
    } = req.body;
    
    const response = await ResponseHistory.createEntry({
      user_id: req.user.id,
      original_email,
      generated_response,
      tone_used,
      ai_provider,
      model_used,
      tokens_used,
      response_time_ms
    });
    
    res.status(201).json({
      message: 'Response history created successfully',
      response: response.toJSON()
    });
    
  } catch (error) {
    console.error('Create history error:', error);
    res.status(500).json({
      error: 'Failed to create response history',
      message: error.message
    });
  }
});

// Rate a response
router.post('/:responseId/rate', [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('feedback')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Feedback must be less than 1000 characters')
], handleValidationErrors, async (req, res) => {
  try {
    const { responseId } = req.params;
    const { rating, feedback } = req.body;
    
    const response = await ResponseHistory.findOne({
      where: {
        id: responseId,
        user_id: req.user.id
      }
    });
    
    if (!response) {
      return res.status(404).json({
        error: 'Response not found',
        code: 'RESPONSE_NOT_FOUND'
      });
    }
    
    await response.addRating(rating, feedback);
    
    res.json({
      message: 'Rating added successfully',
      response: response.toJSON()
    });
    
  } catch (error) {
    console.error('Rate response error:', error);
    res.status(500).json({
      error: 'Failed to rate response',
      message: error.message
    });
  }
});

// Mark response as exported
router.post('/:responseId/export', async (req, res) => {
  try {
    const { responseId } = req.params;
    
    const response = await ResponseHistory.findOne({
      where: {
        id: responseId,
        user_id: req.user.id
      }
    });
    
    if (!response) {
      return res.status(404).json({
        error: 'Response not found',
        code: 'RESPONSE_NOT_FOUND'
      });
    }
    
    await response.markAsExported();
    
    res.json({
      message: 'Response marked as exported',
      response: response.toJSON()
    });
    
  } catch (error) {
    console.error('Export response error:', error);
    res.status(500).json({
      error: 'Failed to mark response as exported',
      message: error.message
    });
  }
});

// Delete response from history
router.delete('/:responseId', async (req, res) => {
  try {
    const { responseId } = req.params;
    
    const response = await ResponseHistory.findOne({
      where: {
        id: responseId,
        user_id: req.user.id
      }
    });
    
    if (!response) {
      return res.status(404).json({
        error: 'Response not found',
        code: 'RESPONSE_NOT_FOUND'
      });
    }
    
    await response.destroy();
    
    res.json({
      message: 'Response deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete response error:', error);
    res.status(500).json({
      error: 'Failed to delete response',
      message: error.message
    });
  }
});

// Get user's usage statistics
router.get('/stats/usage', [
  query('period')
    .optional()
    .isIn(['day', 'week', 'month', 'year'])
    .withMessage('Period must be day, week, month, or year'),
  query('days')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Days must be between 1 and 365')
], handleValidationErrors, async (req, res) => {
  try {
    const { period = 'month', days } = req.query;
    
    let startDate;
    const endDate = new Date();
    
    if (days) {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(days));
    } else {
      startDate = new Date();
      switch (period) {
        case 'day':
          startDate.setDate(startDate.getDate() - 1);
          break;
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
      }
    }
    
    const stats = await ResponseHistory.getUserUsageStats(
      req.user.id,
      startDate,
      endDate
    );
    
    res.json({
      period: period,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      stats: stats
    });
    
  } catch (error) {
    console.error('Get usage stats error:', error);
    res.status(500).json({
      error: 'Failed to get usage statistics',
      message: error.message
    });
  }
});

// Export history data (CSV format)
router.get('/export/csv', [
  query('start_date')
    .optional()
    .isISO8601()
    .withMessage('Start date must be in ISO 8601 format'),
  query('end_date')
    .optional()
    .isISO8601()
    .withMessage('End date must be in ISO 8601 format'),
  query('tone')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Tone filter cannot be empty')
], handleValidationErrors, async (req, res) => {
  try {
    const { start_date, end_date, tone } = req.query;
    
    const options = {
      page: 1,
      limit: 10000, // Large limit for export
      filters: {}
    };
    
    if (tone) options.filters.tone_used = tone;
    if (start_date) options.filters.start_date = new Date(start_date);
    if (end_date) options.filters.end_date = new Date(end_date);
    
    const history = await ResponseHistory.getUserHistory(req.user.id, options);
    
    // Convert to CSV format
    const csvHeaders = [
      'Date',
      'Original Email',
      'Generated Response',
      'Tone Used',
      'AI Provider',
      'Model Used',
      'Tokens Used',
      'Response Time (ms)',
      'User Rating',
      'Feedback',
      'Exported'
    ];
    
    const csvRows = history.responses.map(response => [
      response.created_at.toISOString(),
      `"${response.original_email.replace(/"/g, '""')}"`,
      `"${response.generated_response.replace(/"/g, '""')}"`,
      response.tone_used,
      response.ai_provider,
      response.model_used || '',
      response.tokens_used || '',
      response.response_time_ms || '',
      response.user_rating || '',
      response.user_feedback ? `"${response.user_feedback.replace(/"/g, '""')}"` : '',
      response.exported ? 'Yes' : 'No'
    ]);
    
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.join(','))
    ].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="mailmuse-history-${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csvContent);
    
  } catch (error) {
    console.error('Export history error:', error);
    res.status(500).json({
      error: 'Failed to export history',
      message: error.message
    });
  }
});

// Bulk delete responses
router.delete('/bulk', [
  body('response_ids')
    .isArray({ min: 1, max: 100 })
    .withMessage('Must provide 1-100 response IDs'),
  body('response_ids.*')
    .isUUID()
    .withMessage('Each response ID must be a valid UUID')
], handleValidationErrors, async (req, res) => {
  try {
    const { response_ids } = req.body;
    
    const deletedCount = await ResponseHistory.destroy({
      where: {
        id: response_ids,
        user_id: req.user.id
      }
    });
    
    res.json({
      message: `${deletedCount} responses deleted successfully`,
      deleted_count: deletedCount,
      requested_count: response_ids.length
    });
    
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({
      error: 'Failed to delete responses',
      message: error.message
    });
  }
});

module.exports = router;