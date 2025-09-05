# MailMuse AI - Email Response Generator

An AI-powered email response generator that helps you craft perfect email replies in seconds with different tones and styles.

## Features

- **AI-Powered Responses**: Generate contextual email responses using OpenAI's GPT models
- **Multiple Tones**: Choose from formal, casual, friendly, concise, witty, and professional tones
- **Multiple Variations**: Get 3-4 different response options per generation
- **User Authentication**: Login/signup system with plan management
- **Usage Limits**: Free plan with upgrade options to Pro and Premium
- **Premium Features**: Email analysis, custom tones, team collaboration, and analytics
- **Response Management**: Copy, edit, and save responses with history tracking

## Setup Instructions

### 1. Basic Setup

1. Clone or download this repository
2. Open the project folder in your terminal
3. Start a local server:
   ```bash
   python3 -m http.server 8000
   ```
4. Open your browser and go to `http://localhost:8000`

## 🚀 Quick Setup

1. **Clone or download** this repository
2. **Get a free OpenRouter API key** (recommended - see instructions below)
3. **Add your API key** to `script.js`
4. **Open `index.html`** in your browser
5. **Start generating responses!**

### 🆓 Recommended: Free OpenRouter Setup (Default)

1. Visit [OpenRouter](https://openrouter.ai/)
2. Sign up for a free account
3. Go to Keys section in your account
4. Create a new API key
5. Copy the API key and replace `sk-or-v1-get_free_key_from_openrouter_ai` in `script.js`

**Why OpenRouter?**
- Access to multiple AI models through one API
- Often provides free credits for new users
- Competitive pricing and transparent costs
- High-quality models including Llama 3.1, GPT, Claude, and more
- No credit card required for many free models

### 2. Enable AI Integration

Choose from multiple AI providers - including FREE options! The app supports:

#### Option 1: OpenRouter (Multiple Models - RECOMMENDED)

1. Visit [OpenRouter](https://openrouter.ai/)
2. Sign up for a free account
3. Go to Keys section and create an API key
4. In `script.js`, set:
   ```javascript
   const AI_CONFIG = {
       PROVIDER: 'openrouter',
       OPENROUTER: {
           API_KEY: 'your-openrouter-api-key-here',
           MODEL: 'meta-llama/llama-3.1-8b-instruct:free', // Free model
           MAX_TOKENS: 300,
           TEMPERATURE: 0.7
       }
   };
   ```
   **Features: Multiple models, often free credits, competitive pricing**
    **Cost: Free tier available, then pay-per-use**

 #### Option 2: Hugging Face (FREE - Recommended for beginners)
1. Go to [Hugging Face](https://huggingface.co/settings/tokens)
2. Sign up for a free account
3. Create a new access token
4. In `script.js`, set:
   ```javascript
   const AI_CONFIG = {
       PROVIDER: 'huggingface', // Set this
       HUGGINGFACE: {
           API_KEY: 'hf_your-token-here', // Replace with your token
           MODEL: 'microsoft/DialoGPT-large',
           MAX_TOKENS: 300,
           TEMPERATURE: 0.7
       }
   };
   ```
   **Free tier: 1000 requests/month**

#### Option 3: Groq (FREE - Very Fast)
1. Go to [Groq Console](https://console.groq.com/keys)
2. Sign up for a free account
3. Create an API key
4. In `script.js`, set:
   ```javascript
   const AI_CONFIG = {
       PROVIDER: 'groq', // Set this
       GROQ: {
           API_KEY: 'gsk_your-key-here', // Replace with your key
           MODEL: 'llama3-8b-8192',
           MAX_TOKENS: 300,
           TEMPERATURE: 0.7
       }
   };
   ```
   **Free tier: Very generous limits**

#### Option 4: Cohere (FREE Tier)
1. Go to [Cohere Dashboard](https://dashboard.cohere.ai/api-keys)
2. Sign up for a free account
3. Create an API key
4. In `script.js`, set:
   ```javascript
   const AI_CONFIG = {
       PROVIDER: 'cohere', // Set this
       COHERE: {
           API_KEY: 'your-cohere-key-here', // Replace with your key
           MODEL: 'command-light',
           MAX_TOKENS: 300,
           TEMPERATURE: 0.7
       }
   };
   ```
   **Free tier: 100 requests/month**

#### Option 5: OpenAI (Paid - Highest Quality)
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign up and add billing information
3. Create an API key
4. In `script.js`, set:
   ```javascript
   const AI_CONFIG = {
       PROVIDER: 'openai', // Set this
       OPENAI: {
           API_KEY: 'sk-your-key-here', // Replace with your key
           MODEL: 'gpt-3.5-turbo', // or 'gpt-4'
           MAX_TOKENS: 300,
           TEMPERATURE: 0.7
       }
   };
   ```
   **Cost: ~$0.002 per 1K tokens**

#### Option 6: xAI (Grok - REQUIRES PAID CREDITS)

⚠️ **Note**: xAI requires paid credits to use their API. New accounts don't have free credits.

1. Go to [xAI Console](https://console.x.ai/)
2. Sign up for an account
3. Purchase credits at your team's console page
4. Navigate to API Keys section
5. Create a new API key
6. In `script.js`, set:
   ```javascript
   const AI_CONFIG = {
       PROVIDER: 'xai', // Set this
       XAI: {
           API_KEY: 'xai-your-key-here', // Replace with your key
           MODEL: 'grok-beta',
           MAX_TOKENS: 300,
           TEMPERATURE: 0.7
       }
   };
   ```
   **Features: Real-time information, engaging responses**
   **Requires payment for usage**

### 3. Security Notes

⚠️ **Important Security Information:**
- Never commit your API keys to public repositories
- Keep your API keys secure and private
- For production use, store API keys in environment variables
- Monitor your API usage and set appropriate limits
- Each provider has different rate limits and pricing

## How It Works

1. **Without AI Setup**: The application uses predefined templates for different tones
2. **With AI Setup**: The application sends your email and tone preference to your chosen AI provider to generate contextual, personalized responses
3. **Provider Selection**: Simply change the `PROVIDER` setting to switch between AI services
4. **Automatic Fallback**: If AI fails, the app automatically uses template responses

## Usage

1. **Login/Signup**: Create an account or log in
2. **Paste Email**: Copy the email you want to reply to into the text area
3. **Select Tone**: Choose the appropriate tone for your response
4. **Generate**: Click "Generate AI Responses" to get multiple response options
5. **Use Response**: Copy, edit, or save the generated responses

## Plans

- **Free**: 10 responses per session, 3 variations per generation
- **Pro**: Unlimited responses, 4 variations, premium features
- **Premium**: All Pro features plus advanced AI analysis and team collaboration

## Database Configuration

This application uses SQLite as its database, which requires no additional setup. The database file is automatically created in the project directory.

## Troubleshooting

### AI Not Working?
- Check if you've added your API key correctly for your chosen provider
- Verify your account has available quota/credits
- Check browser console for error messages
- The app will fall back to template responses if AI fails
- Try switching to a different AI provider

### Common Issues by Provider

#### Hugging Face Issues
- **"API key not configured"**: Add your Hugging Face token
- **"Model loading"**: Some models need time to load, try again in a few minutes
- **"Rate limit exceeded"**: You've hit the 1000/month limit, try another provider

#### Groq Issues
- **"API key not configured"**: Add your Groq API key
- **"Rate limit exceeded"**: Wait a moment and try again
- **"Model not available"**: Try switching to a different Groq model

#### Cohere Issues
- **"API key not configured"**: Add your Cohere API key
- **"Quota exceeded"**: You've hit the 100/month limit, upgrade or try another provider
- **"Invalid request"**: Check your model configuration

#### OpenAI Issues
- **"API key not configured"**: Add your OpenAI API key
- **"Insufficient credits"**: Add credits to your OpenAI account
- **"Rate limit exceeded"**: Wait a moment and try again, or upgrade your plan

#### xAI Issues
- **"API key not configured"**: Add your xAI API key
- **"Quota exceeded"**: Check your account credits and usage limits
- **"Model not available"**: Grok model may be temporarily unavailable, try again later
- **"Invalid request"**: Verify your API key format and model configuration

### Quick Fixes
- **Switch Providers**: Change `PROVIDER` in `AI_CONFIG` to try a different service
- **Check Console**: Open browser developer tools (F12) to see detailed error messages
- **Refresh Page**: Sometimes a simple page refresh resolves temporary issues
- **Test AI**: Try entering a sample email and clicking "Generate Responses" to see if AI is working
- **CORS Issues**: If testing locally, CORS errors are normal. The AI will work when deployed to a proper server

### Testing the AI Integration

1. **Open the Application**: Go to `http://localhost:8000/`
2. **Enter Test Email**: Type or paste an email in the input area
3. **Select Tone**: Choose your preferred response tone
4. **Generate Responses**: Click the "Generate Responses" button
5. **Check Results**: 
   - If AI is working: You'll see unique, contextual responses
   - If AI fails: You'll see a notification and template responses as fallback
6. **Check Browser Console**: Press F12 and look at the Console tab for detailed error messages

### Common Issues When Testing

- **"Failed to fetch" Error**: This usually indicates a CORS issue when testing locally. This is normal and expected.
- **"API key not configured"**: The API key format is incorrect or missing
- **Template Responses Only**: If you only see generic template responses, the AI integration has failed and fallen back to templates
- **No Error Messages**: If there are no error notifications, check the browser console (F12) for technical details
- **Test Template Mode**: The app works without any API keys using templates

## File Structure

```
mail-replay/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality with AI integration
└── README.md           # This file
```

## Technologies Used

- HTML5, CSS3, JavaScript (ES6+)
- OpenAI GPT API for AI responses
- Local Storage for data persistence
- Responsive design with modern UI/UX

## License

This project is for educational and personal use. Please respect OpenAI's usage policies when using their API.