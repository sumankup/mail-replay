/**
 * AI Service for MailMuse AI
 * Supports multiple AI providers with fallback mechanisms
 * Free tier focus: Groq, Hugging Face, OpenAI free tier
 */

class AIService {
    constructor() {
        this.providers = {
            openrouter: {
                name: 'OpenRouter',
                baseUrl: 'https://openrouter.ai/api/v1',
                models: {
                    fast: 'meta-llama/llama-3.2-3b-instruct:free',
                    balanced: 'meta-llama/llama-3.1-8b-instruct:free',
                    premium: 'anthropic/claude-3.5-sonnet'
                },
                limits: {
                    tokensPerDay: 200000,
                    requestsPerDay: 200,
                    requestsPerMinute: 20
                },
                enabled: false,
                apiKey: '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'
            },
            groq: {
                name: 'Groq',
                baseUrl: 'https://api.groq.com/openai/v1',
                models: {
                    fast: 'llama-3.1-8b-instant',
                    balanced: 'llama-3.3-70b-versatile',
                    premium: 'openai/gpt-oss-20b'
                },
                limits: {
                    tokensPerDay: 500000,
                    requestsPerDay: 14400,
                    requestsPerMinute: 30
                },
                enabled: false,
                apiKey: null
            },
            huggingface: {
                name: 'Hugging Face',
                baseUrl: 'https://api-inference.huggingface.co/models',
                models: {
                    fast: 'microsoft/DialoGPT-medium',
                    balanced: 'microsoft/DialoGPT-large',
                    premium: 'mistralai/Mixtral-8x7B-Instruct-v0.1'
                },
                limits: {
                    requestsPerHour: 1000,
                    requestsPerDay: 10000
                },
                enabled: false,
                apiKey: null
            },
            openai: {
                name: 'OpenAI',
                baseUrl: 'https://api.openai.com/v1',
                models: {
                    fast: 'gpt-3.5-turbo',
                    balanced: 'gpt-4o-mini',
                    premium: 'gpt-4o'
                },
                limits: {
                    tokensPerMinute: 200000,
                    requestsPerMinute: 500
                },
                enabled: false,
                apiKey: null
            }
        };
        
        this.currentProvider = null;
        this.requestCounts = {};
        this.lastRequestTime = {};
        
        this.initializeProviders();
    }
    
    /**
     * Initialize providers based on available API keys
     */
    initializeProviders() {
        // Check for API keys in various sources
        const openrouterKey = this.getApiKey('OPENROUTER_API_KEY') || this.providers.openrouter.apiKey;
        const groqKey = this.getApiKey('GROQ_API_KEY');
        const hfKey = this.getApiKey('HUGGINGFACE_API_KEY');
        const openaiKey = this.getApiKey('OPENAI_API_KEY');
        
        if (openrouterKey) {
            this.providers.openrouter.apiKey = openrouterKey;
            this.providers.openrouter.enabled = true;
            this.currentProvider = 'openrouter';
        }
        
        if (groqKey) {
            this.providers.groq.apiKey = groqKey;
            this.providers.groq.enabled = true;
            if (!this.currentProvider) this.currentProvider = 'groq';
        }
        
        if (hfKey) {
            this.providers.huggingface.apiKey = hfKey;
            this.providers.huggingface.enabled = true;
            if (!this.currentProvider) this.currentProvider = 'huggingface';
        }
        
        if (openaiKey) {
            this.providers.openai.apiKey = openaiKey;
            this.providers.openai.enabled = true;
            if (!this.currentProvider) this.currentProvider = 'openai';
        }
        
        // Initialize request tracking
        Object.keys(this.providers).forEach(provider => {
            this.requestCounts[provider] = { daily: 0, hourly: 0, minute: 0 };
            this.lastRequestTime[provider] = Date.now();
        });
    }
    
    /**
     * Get API key from various sources
     */
    getApiKey(keyName) {
        // Try localStorage first (for demo purposes)
        const localKey = localStorage.getItem(keyName);
        if (localKey) return localKey;
        
        // Try environment variables (if available)
        if (typeof process !== 'undefined' && process.env) {
            return process.env[keyName];
        }
        
        return null;
    }
    
    /**
     * Update API keys dynamically
     */
    updateApiKeys(apiKeys) {
        // Update OpenRouter
        if (apiKeys.openrouter) {
            this.providers.openrouter.apiKey = apiKeys.openrouter;
            this.providers.openrouter.enabled = true;
            if (!this.currentProvider) this.currentProvider = 'openrouter';
        }
        
        // Update Groq
        if (apiKeys.groq) {
            this.providers.groq.apiKey = apiKeys.groq;
            this.providers.groq.enabled = true;
            if (!this.currentProvider) this.currentProvider = 'groq';
        }
        
        // Update Hugging Face
        if (apiKeys.huggingface) {
            this.providers.huggingface.apiKey = apiKeys.huggingface;
            this.providers.huggingface.enabled = true;
            if (!this.currentProvider) this.currentProvider = 'huggingface';
        }
        
        // Update OpenAI
        if (apiKeys.openai) {
            this.providers.openai.apiKey = apiKeys.openai;
            this.providers.openai.enabled = true;
            if (!this.currentProvider) this.currentProvider = 'openai';
        }
        
        console.log('AI providers updated:', {
            current: this.currentProvider,
            enabled: Object.keys(this.providers).filter(key => this.providers[key].enabled)
        });
    }
    
    /**
     * Set API key for a provider
     */
    setApiKey(provider, apiKey) {
        if (this.providers[provider]) {
            this.providers[provider].apiKey = apiKey;
            this.providers[provider].enabled = !!apiKey;
            localStorage.setItem(`${provider.toUpperCase()}_API_KEY`, apiKey);
            
            if (!this.currentProvider && apiKey) {
                this.currentProvider = provider;
            }
        }
    }
    
    /**
     * Generate email response using AI
     */
    async generateEmailResponse(originalEmail, tone = 'professional', context = '') {
        const prompt = this.buildEmailPrompt(originalEmail, tone, context);
        
        // Try current provider first
        if (this.currentProvider) {
            try {
                const response = await this.callProvider(this.currentProvider, prompt);
                if (response) return response;
            } catch (error) {
                console.warn(`Primary provider ${this.currentProvider} failed:`, error.message);
            }
        }
        
        // Try fallback providers
        const enabledProviders = Object.keys(this.providers)
            .filter(p => p !== this.currentProvider && this.providers[p].enabled);
            
        for (const provider of enabledProviders) {
            try {
                const response = await this.callProvider(provider, prompt);
                if (response) {
                    console.log(`Fallback to ${provider} successful`);
                    return response;
                }
            } catch (error) {
                console.warn(`Fallback provider ${provider} failed:`, error.message);
            }
        }
        
        // If all providers fail, return mock response
        console.warn('All AI providers failed, using mock response');
        return this.getMockResponse(originalEmail, tone);
    }
    
    /**
     * Build email generation prompt
     */
    buildEmailPrompt(originalEmail, tone, context) {
        const toneInstructions = {
            professional: 'Write in a professional, business-appropriate tone.',
            friendly: 'Write in a warm, friendly, and approachable tone.',
            formal: 'Write in a formal, respectful, and courteous tone.',
            casual: 'Write in a casual, relaxed, and conversational tone.'
        };
        
        return `You are an AI email assistant. Generate a professional email response based on the following:

Original Email:
${originalEmail}

Tone: ${tone}
Instructions: ${toneInstructions[tone] || toneInstructions.professional}

Additional Context: ${context}

Generate a concise, appropriate email response. Do not include subject line or signatures. Focus on the message body only.`;
    }
    
    /**
     * Call specific AI provider
     */
    async callProvider(providerName, prompt) {
        const provider = this.providers[providerName];
        if (!provider || !provider.enabled) {
            throw new Error(`Provider ${providerName} not available`);
        }
        
        // Check rate limits
        if (!this.checkRateLimit(providerName)) {
            throw new Error(`Rate limit exceeded for ${providerName}`);
        }
        
        switch (providerName) {
            case 'openrouter':
                return await this.callOpenRouter(provider, prompt);
            case 'groq':
                return await this.callGroq(provider, prompt);
            case 'huggingface':
                return await this.callHuggingFace(provider, prompt);
            case 'openai':
                return await this.callOpenAI(provider, prompt);
            default:
                throw new Error(`Unknown provider: ${providerName}`);
        }
    }
    
    /**
     * Call OpenRouter API
     */
    async callOpenRouter(provider, prompt) {
        const response = await fetch(`${provider.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${provider.apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://mailmuse.ai',
                'X-Title': 'MailMuse AI'
            },
            body: JSON.stringify({
                model: provider.models.fast,
                messages: [{
                    role: 'user',
                    content: prompt
                }],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        this.updateRequestCount('openrouter');
        return data.choices[0]?.message?.content?.trim();
    }
    
    /**
     * Call Groq API
     */
    async callGroq(provider, prompt) {
        const response = await fetch(`${provider.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${provider.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: provider.models.fast,
                messages: [{
                    role: 'user',
                    content: prompt
                }],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            throw new Error(`Groq API error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        this.updateRequestCount(provider.name);
        return data.choices[0]?.message?.content?.trim();
    }
    
    /**
     * Call Hugging Face API
     */
    async callHuggingFace(provider, prompt) {
        const response = await fetch(`${provider.baseUrl}/${provider.models.fast}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${provider.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: prompt,
                parameters: {
                    max_new_tokens: 500,
                    temperature: 0.7,
                    return_full_text: false
                }
            })
        });
        
        if (!response.ok) {
            throw new Error(`Hugging Face API error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        this.updateRequestCount(provider.name);
        return data[0]?.generated_text?.trim();
    }
    
    /**
     * Call OpenAI API
     */
    async callOpenAI(provider, prompt) {
        const response = await fetch(`${provider.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${provider.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: provider.models.fast,
                messages: [{
                    role: 'user',
                    content: prompt
                }],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        this.updateRequestCount(provider.name);
        return data.choices[0]?.message?.content?.trim();
    }
    
    /**
     * Check rate limits for provider
     */
    checkRateLimit(providerName) {
        const provider = this.providers[providerName];
        const counts = this.requestCounts[providerName];
        const now = Date.now();
        const lastRequest = this.lastRequestTime[providerName];
        
        // Reset counters based on time elapsed
        if (now - lastRequest > 60000) { // 1 minute
            counts.minute = 0;
        }
        if (now - lastRequest > 3600000) { // 1 hour
            counts.hourly = 0;
        }
        if (now - lastRequest > 86400000) { // 1 day
            counts.daily = 0;
        }
        
        // Check limits
        if (provider.limits.requestsPerMinute && counts.minute >= provider.limits.requestsPerMinute) {
            return false;
        }
        if (provider.limits.requestsPerHour && counts.hourly >= provider.limits.requestsPerHour) {
            return false;
        }
        if (provider.limits.requestsPerDay && counts.daily >= provider.limits.requestsPerDay) {
            return false;
        }
        
        return true;
    }
    
    /**
     * Update request count for provider
     */
    updateRequestCount(providerName) {
        const counts = this.requestCounts[providerName];
        counts.minute++;
        counts.hourly++;
        counts.daily++;
        this.lastRequestTime[providerName] = Date.now();
    }
    
    /**
     * Get mock response as fallback
     */
    getMockResponse(originalEmail, tone) {
        const mockResponses = {
            professional: "Thank you for your email. I have reviewed your message and will respond accordingly. I appreciate your time and look forward to our continued correspondence.",
            friendly: "Hi there! Thanks so much for reaching out. I really appreciate your message and wanted to get back to you right away. Looking forward to hearing from you soon!",
            formal: "Dear Colleague, I acknowledge receipt of your correspondence and wish to express my gratitude for bringing this matter to my attention. I shall provide a comprehensive response at my earliest convenience.",
            casual: "Hey! Got your message - thanks for sending that over. I'll take a look and get back to you soon. Hope you're having a great day!"
        };
        
        return mockResponses[tone] || mockResponses.professional;
    }
    
    /**
     * Get provider status
     */
    getProviderStatus() {
        const status = {};
        Object.keys(this.providers).forEach(name => {
            const provider = this.providers[name];
            status[name] = {
                enabled: provider.enabled,
                hasApiKey: !!provider.apiKey,
                requestCounts: this.requestCounts[name],
                limits: provider.limits
            };
        });
        return status;
    }
    
    /**
     * Get available providers
     */
    getAvailableProviders() {
        return Object.keys(this.providers)
            .filter(name => this.providers[name].enabled)
            .map(name => ({
                name,
                displayName: this.providers[name].name,
                models: this.providers[name].models
            }));
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIService;
} else {
    window.AIService = AIService;
}