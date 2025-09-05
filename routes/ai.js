const express = require('express');
const { body, validationResult } = require('express-validator');
const ResponseHistory = require('../models/ResponseHistory');
const CustomTone = require('../models/CustomTone');
const UsageAnalytics = require('../models/UsageAnalytics');
const { checkUsageLimit } = require('../middleware/auth');
const router = express.Router();

// Import AI service (assuming it's available in the frontend)
// For now, we'll create a simple AI service wrapper
class AIServiceWrapper {
  constructor() {
    this.providers = {
      openrouter: {
        name: 'OpenRouter',
        baseUrl: 'https://openrouter.ai/api/v1',
        models: ['meta-llama/llama-3.1-8b-instruct:free'],
        limits: { rpm: 20, tpm: 200000 }
      },
      groq: {
        name: 'Groq',
        baseUrl: 'https://api.groq.com/openai/v1',
        models: ['llama3-8b-8192'],
        limits: { rpm: 30, tpm: 6000 }
      },
      huggingface: {
        name: 'Hugging Face',
        baseUrl: 'https://api-inference.huggingface.co/models',
        models: ['microsoft/DialoGPT-medium'],
        limits: { rpm: 1000, tpm: 10000 }
      }
    };
  }

  async generateResponse(originalEmail, toneConfig, userApiKeys, userId) {
    const startTime = Date.now();
    
    // Try providers in order of preference
    const providerOrder = ['openrouter', 'groq', 'huggingface'];
    
    for (const providerId of providerOrder) {
      const provider = this.providers[providerId];
      const apiKey = userApiKeys[providerId];
      
      if (!apiKey) continue;
      
      try {
        const result = await this.callProvider(providerId, provider, apiKey, originalEmail, toneConfig);
        const responseTime = Date.now() - startTime;
        
        // Record usage analytics
        await UsageAnalytics.recordUsage({
          user_id: userId,
          ai_provider: providerId,
          model_used: result.model,
          tokens_used: result.tokensUsed,
          response_time_ms: responseTime,
          success: true
        });
        
        return {
          response: result.response,
          provider: providerId,
          model: result.model,
          tokensUsed: result.tokensUsed,
          responseTime
        };
        
      } catch (error) {
        console.error(`Provider ${providerId} failed:`, error.message);
        
        // Record failed usage
        await UsageAnalytics.recordUsage({
          user_id: userId,
          ai_provider: providerId,
          model_used: provider.models[0],
          tokens_used: 0,
          response_time_ms: Date.now() - startTime,
          success: false,
          error_message: error.message
        });
        
        continue;
      }
    }
    
    throw new Error('All AI providers failed or no API keys provided');
  }

  async callProvider(providerId, provider, apiKey, originalEmail, toneConfig) {
    const prompt = this.buildPrompt(originalEmail, toneConfig);
    
    if (providerId === 'openrouter') {
      return await this.callOpenRouter(provider, apiKey, prompt);
    } else if (providerId === 'groq') {
      return await this.callGroq(provider, apiKey, prompt);
    } else if (providerId === 'huggingface') {
      return await this.callHuggingFace(provider, apiKey, prompt);
    }
    
    throw new Error(`Unknown provider: ${providerId}`);
  }

  buildPrompt(originalEmail, toneConfig) {
    const { formality, friendliness, directness, enthusiasm } = toneConfig;
    
    let toneDescription = '';
    
    // Build tone description
    const toneMap = {
      formality: { low: 'casual', medium: 'professional', high: 'very formal' },
      friendliness: { low: 'neutral', medium: 'friendly', high: 'very warm' },
      directness: { low: 'diplomatic', medium: 'clear', high: 'very direct' },
      enthusiasm: { low: 'calm', medium: 'positive', high: 'enthusiastic' }
    };
    
    toneDescription = `Write in a ${toneMap.formality[formality]}, ${toneMap.friendliness[friendliness]}, ${toneMap.directness[directness]}, and ${toneMap.enthusiasm[enthusiasm]} tone.`;
    
    return `You are an AI assistant that helps write professional email responses. ${toneDescription}

Original email:
${originalEmail}

Please write a thoughtful and appropriate response to this email. Keep it concise but complete. Do not include subject lines or email headers, just the response body.`;
  }

  async callOpenRouter(provider, apiKey, prompt) {
    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://mailmuse.ai',
        'X-Title': 'MailMuse AI'
      },
      body: JSON.stringify({
        model: provider.models[0],
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenRouter API error');
    }

    const data = await response.json();
    return {
      response: data.choices[0].message.content.trim(),
      model: provider.models[0],
      tokensUsed: data.usage?.total_tokens || 0
    };
  }

  async callGroq(provider, apiKey, prompt) {
    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: provider.models[0],
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Groq API error');
    }

    const data = await response.json();
    return {
      response: data.choices[0].message.content.trim(),
      model: provider.models[0],
      tokensUsed: data.usage?.total_tokens || 0
    };
  }

  async callHuggingFace(provider, apiKey, prompt) {
    const response = await fetch(`${provider.baseUrl}/${provider.models[0]}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_length: 500,
          temperature: 0.7,
          return_full_text: false
        }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Hugging Face API error');
    }

    const data = await response.json();
    const generatedText = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;
    
    return {
      response: generatedText?.trim() || 'No response generated',
      model: provider.models[0],
      tokensUsed: generatedText?.length || 0 // Approximate token count
    };
  }
}

const aiService = new AIServiceWrapper();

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

// Generate email response
router.post('/generate', checkUsageLimit, [
  body('original_email')
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage('Original email must be between 10 and 10000 characters'),
  body('tone_id')
    .optional()
    .isUUID()
    .withMessage('Tone ID must be a valid UUID'),
  body('tone_config')
    .optional()
    .isObject()
    .withMessage('Tone config must be an object'),
  body('api_keys')
    .isObject()
    .withMessage('API keys must be provided'),
  body('save_to_history')
    .optional()
    .isBoolean()
    .withMessage('Save to history must be a boolean')
], handleValidationErrors, async (req, res) => {
  try {
    const {
      original_email,
      tone_id,
      tone_config,
      api_keys,
      save_to_history = true
    } = req.body;

    let toneToUse = tone_config;
    let toneName = 'Custom';

    // If tone_id is provided, fetch the tone
    if (tone_id) {
      const tone = await CustomTone.findOne({
        where: {
          id: tone_id,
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

      toneToUse = tone.tone_config;
      toneName = tone.name;
      
      // Increment usage for custom tones
      if (tone.user_id === req.user.id) {
        await tone.incrementUsage();
      }
    }

    // Validate tone config
    if (!toneToUse || !toneToUse.formality || !toneToUse.friendliness || 
        !toneToUse.directness || !toneToUse.enthusiasm) {
      return res.status(400).json({
        error: 'Invalid tone configuration',
        code: 'INVALID_TONE_CONFIG'
      });
    }

    // Validate API keys
    const hasValidKey = Object.values(api_keys).some(key => key && key.trim());
    if (!hasValidKey) {
      return res.status(400).json({
        error: 'At least one API key must be provided',
        code: 'NO_API_KEYS'
      });
    }

    // Generate response using AI service
    const result = await aiService.generateResponse(
      original_email,
      toneToUse,
      api_keys,
      req.user.id
    );

    // Save to history if requested
    let historyEntry = null;
    if (save_to_history) {
      historyEntry = await ResponseHistory.createEntry({
        user_id: req.user.id,
        original_email,
        generated_response: result.response,
        tone_used: toneName,
        ai_provider: result.provider,
        model_used: result.model,
        tokens_used: result.tokensUsed,
        response_time_ms: result.responseTime
      });
    }

    res.json({
      generated_response: result.response,
      metadata: {
        ai_provider: result.provider,
        model_used: result.model,
        tokens_used: result.tokensUsed,
        response_time_ms: result.responseTime,
        tone_used: toneName,
        saved_to_history: save_to_history,
        history_id: historyEntry?.id
      }
    });

  } catch (error) {
    console.error('Generate response error:', error);
    
    // Handle specific AI service errors
    if (error.message.includes('All AI providers failed')) {
      return res.status(503).json({
        error: 'AI service unavailable',
        message: 'All AI providers are currently unavailable. Please check your API keys and try again.',
        code: 'AI_SERVICE_UNAVAILABLE'
      });
    }
    
    if (error.message.includes('API key')) {
      return res.status(401).json({
        error: 'Invalid API key',
        message: 'One or more API keys are invalid. Please check your settings.',
        code: 'INVALID_API_KEY'
      });
    }
    
    res.status(500).json({
      error: 'Failed to generate response',
      message: error.message
    });
  }
});

// Test AI connection
router.post('/test', [
  body('provider')
    .isIn(['openrouter', 'groq', 'huggingface'])
    .withMessage('Invalid AI provider'),
  body('api_key')
    .trim()
    .isLength({ min: 1 })
    .withMessage('API key is required')
], handleValidationErrors, async (req, res) => {
  try {
    const { provider, api_key } = req.body;
    
    const providerConfig = aiService.providers[provider];
    if (!providerConfig) {
      return res.status(400).json({
        error: 'Invalid provider',
        code: 'INVALID_PROVIDER'
      });
    }

    // Test with a simple prompt
    const testPrompt = 'Hello, this is a test. Please respond with "Test successful".';
    
    try {
      const result = await aiService.callProvider(
        provider,
        providerConfig,
        api_key,
        testPrompt,
        { formality: 'medium', friendliness: 'medium', directness: 'medium', enthusiasm: 'medium' }
      );
      
      res.json({
        success: true,
        message: 'API connection successful',
        provider: provider,
        model: result.model,
        test_response: result.response.substring(0, 100) + (result.response.length > 100 ? '...' : '')
      });
      
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'API connection failed',
        message: error.message,
        provider: provider
      });
    }
    
  } catch (error) {
    console.error('Test AI connection error:', error);
    res.status(500).json({
      error: 'Failed to test AI connection',
      message: error.message
    });
  }
});

// Get available AI providers and their status
router.get('/providers', async (req, res) => {
  try {
    const providers = Object.entries(aiService.providers).map(([id, config]) => ({
      id,
      name: config.name,
      models: config.models,
      limits: config.limits,
      status: 'available' // Could be enhanced to check actual status
    }));
    
    res.json({
      providers
    });
    
  } catch (error) {
    console.error('Get providers error:', error);
    res.status(500).json({
      error: 'Failed to get AI providers',
      message: error.message
    });
  }
});

// Get user's AI usage statistics
router.get('/usage', async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const usage = await UsageAnalytics.getUserUsage(
      req.user.id,
      startOfDay,
      new Date()
    );
    
    // Get daily limits based on subscription
    const dailyLimits = await UsageAnalytics.getDailyLimits(req.user.subscription_plan);
    
    res.json({
      daily_usage: usage,
      daily_limits: dailyLimits,
      subscription_plan: req.user.subscription_plan
    });
    
  } catch (error) {
    console.error('Get AI usage error:', error);
    res.status(500).json({
      error: 'Failed to get AI usage statistics',
      message: error.message
    });
  }
});

module.exports = router;