const express = require('express');
const { body, validationResult } = require('express-validator');
const CustomTone = require('../models/CustomTone');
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

// Get all tones for user (default + custom)
router.get('/', async (req, res) => {
  try {
    const tones = await CustomTone.getAllTonesForUser(req.user.id);
    
    res.json({
      default_tones: tones.default,
      custom_tones: tones.custom,
      total_count: tones.default.length + tones.custom.length
    });
    
  } catch (error) {
    console.error('Get tones error:', error);
    res.status(500).json({
      error: 'Failed to get tones',
      message: error.message
    });
  }
});

// Get default tones only
router.get('/default', async (req, res) => {
  try {
    const defaultTones = await CustomTone.getDefaultTones();
    
    res.json({
      tones: defaultTones
    });
    
  } catch (error) {
    console.error('Get default tones error:', error);
    res.status(500).json({
      error: 'Failed to get default tones',
      message: error.message
    });
  }
});

// Get user's custom tones only
router.get('/custom', async (req, res) => {
  try {
    const customTones = await CustomTone.getUserTones(req.user.id);
    
    res.json({
      tones: customTones
    });
    
  } catch (error) {
    console.error('Get custom tones error:', error);
    res.status(500).json({
      error: 'Failed to get custom tones',
      message: error.message
    });
  }
});

// Create new custom tone (Pro+ feature)
router.post('/', requireSubscription('pro'), [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Tone name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('tone_config')
    .isObject()
    .withMessage('Tone configuration must be an object'),
  body('tone_config.formality')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Formality must be low, medium, or high'),
  body('tone_config.friendliness')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Friendliness must be low, medium, or high'),
  body('tone_config.directness')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Directness must be low, medium, or high'),
  body('tone_config.enthusiasm')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Enthusiasm must be low, medium, or high')
], handleValidationErrors, async (req, res) => {
  try {
    const { name, description, tone_config } = req.body;
    
    // Check if user already has a tone with this name
    const existingTone = await CustomTone.findOne({
      where: {
        user_id: req.user.id,
        name: name
      }
    });
    
    if (existingTone) {
      return res.status(409).json({
        error: 'Tone with this name already exists',
        code: 'TONE_EXISTS'
      });
    }
    
    // Check user's custom tone limit based on subscription
    const userTones = await CustomTone.getUserTones(req.user.id);
    const limits = {
      pro: 10,
      premium: 50
    };
    
    const userLimit = limits[req.user.subscription_plan] || 0;
    if (userTones.length >= userLimit) {
      return res.status(403).json({
        error: `Custom tone limit reached (${userLimit} tones)`,
        code: 'TONE_LIMIT_REACHED',
        current_count: userTones.length,
        limit: userLimit
      });
    }
    
    // Create new tone
    const tone = await CustomTone.create({
      user_id: req.user.id,
      name,
      description,
      tone_config
    });
    
    res.status(201).json({
      message: 'Custom tone created successfully',
      tone: tone.toJSON()
    });
    
  } catch (error) {
    console.error('Create tone error:', error);
    res.status(500).json({
      error: 'Failed to create tone',
      message: error.message
    });
  }
});

// Get specific tone by ID
router.get('/:toneId', async (req, res) => {
  try {
    const { toneId } = req.params;
    
    const tone = await CustomTone.findOne({
      where: {
        id: toneId,
        [CustomTone.sequelize.Sequelize.Op.or]: [
          { user_id: req.user.id },
          { user_id: null } // Default tones
        ]
      }
    });
    
    if (!tone) {
      return res.status(404).json({
        error: 'Tone not found',
        code: 'TONE_NOT_FOUND'
      });
    }
    
    res.json({
      tone: tone.toJSON()
    });
    
  } catch (error) {
    console.error('Get tone error:', error);
    res.status(500).json({
      error: 'Failed to get tone',
      message: error.message
    });
  }
});

// Update custom tone
router.put('/:toneId', requireSubscription('pro'), [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Tone name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('tone_config')
    .optional()
    .isObject()
    .withMessage('Tone configuration must be an object')
], handleValidationErrors, async (req, res) => {
  try {
    const { toneId } = req.params;
    const { name, description, tone_config } = req.body;
    
    // Find tone (only user's custom tones can be updated)
    const tone = await CustomTone.findOne({
      where: {
        id: toneId,
        user_id: req.user.id
      }
    });
    
    if (!tone) {
      return res.status(404).json({
        error: 'Tone not found or not editable',
        code: 'TONE_NOT_FOUND'
      });
    }
    
    // Check for name conflicts if name is being changed
    if (name && name !== tone.name) {
      const existingTone = await CustomTone.findOne({
        where: {
          user_id: req.user.id,
          name: name,
          id: { [CustomTone.sequelize.Sequelize.Op.ne]: toneId }
        }
      });
      
      if (existingTone) {
        return res.status(409).json({
          error: 'Tone with this name already exists',
          code: 'TONE_EXISTS'
        });
      }
    }
    
    // Update tone
    if (name !== undefined) tone.name = name;
    if (description !== undefined) tone.description = description;
    if (tone_config !== undefined) {
      // Merge with existing config
      const currentConfig = tone.tone_config || {};
      tone.tone_config = { ...currentConfig, ...tone_config };
    }
    
    await tone.save();
    
    res.json({
      message: 'Tone updated successfully',
      tone: tone.toJSON()
    });
    
  } catch (error) {
    console.error('Update tone error:', error);
    res.status(500).json({
      error: 'Failed to update tone',
      message: error.message
    });
  }
});

// Delete custom tone
router.delete('/:toneId', requireSubscription('pro'), async (req, res) => {
  try {
    const { toneId } = req.params;
    
    // Find tone (only user's custom tones can be deleted)
    const tone = await CustomTone.findOne({
      where: {
        id: toneId,
        user_id: req.user.id
      }
    });
    
    if (!tone) {
      return res.status(404).json({
        error: 'Tone not found or not deletable',
        code: 'TONE_NOT_FOUND'
      });
    }
    
    await tone.destroy();
    
    res.json({
      message: 'Tone deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete tone error:', error);
    res.status(500).json({
      error: 'Failed to delete tone',
      message: error.message
    });
  }
});

// Use tone (increment usage counter)
router.post('/:toneId/use', async (req, res) => {
  try {
    const { toneId } = req.params;
    
    const tone = await CustomTone.findOne({
      where: {
        id: toneId,
        [CustomTone.sequelize.Sequelize.Op.or]: [
          { user_id: req.user.id },
          { user_id: null } // Default tones
        ]
      }
    });
    
    if (!tone) {
      return res.status(404).json({
        error: 'Tone not found',
        code: 'TONE_NOT_FOUND'
      });
    }
    
    // Only increment usage for user's custom tones
    if (tone.user_id === req.user.id) {
      await tone.incrementUsage();
    }
    
    res.json({
      message: 'Tone usage recorded',
      tone: tone.toJSON()
    });
    
  } catch (error) {
    console.error('Use tone error:', error);
    res.status(500).json({
      error: 'Failed to record tone usage',
      message: error.message
    });
  }
});

// Duplicate tone (create copy)
router.post('/:toneId/duplicate', requireSubscription('pro'), [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('New tone name must be between 1 and 100 characters')
], handleValidationErrors, async (req, res) => {
  try {
    const { toneId } = req.params;
    const { name } = req.body;
    
    // Find original tone
    const originalTone = await CustomTone.findOne({
      where: {
        id: toneId,
        [CustomTone.sequelize.Sequelize.Op.or]: [
          { user_id: req.user.id },
          { user_id: null } // Can duplicate default tones
        ]
      }
    });
    
    if (!originalTone) {
      return res.status(404).json({
        error: 'Tone not found',
        code: 'TONE_NOT_FOUND'
      });
    }
    
    // Check if user already has a tone with the new name
    const existingTone = await CustomTone.findOne({
      where: {
        user_id: req.user.id,
        name: name
      }
    });
    
    if (existingTone) {
      return res.status(409).json({
        error: 'Tone with this name already exists',
        code: 'TONE_EXISTS'
      });
    }
    
    // Check user's custom tone limit
    const userTones = await CustomTone.getUserTones(req.user.id);
    const limits = {
      pro: 10,
      premium: 50
    };
    
    const userLimit = limits[req.user.subscription_plan] || 0;
    if (userTones.length >= userLimit) {
      return res.status(403).json({
        error: `Custom tone limit reached (${userLimit} tones)`,
        code: 'TONE_LIMIT_REACHED',
        current_count: userTones.length,
        limit: userLimit
      });
    }
    
    // Create duplicate
    const duplicatedTone = await CustomTone.create({
      user_id: req.user.id,
      name: name,
      description: `Copy of ${originalTone.name}`,
      tone_config: originalTone.tone_config
    });
    
    res.status(201).json({
      message: 'Tone duplicated successfully',
      tone: duplicatedTone.toJSON()
    });
    
  } catch (error) {
    console.error('Duplicate tone error:', error);
    res.status(500).json({
      error: 'Failed to duplicate tone',
      message: error.message
    });
  }
});

module.exports = router;