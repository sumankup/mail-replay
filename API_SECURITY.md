# API Key Security Guide for MailMuse AI

## Overview

This document provides guidelines for securely handling API keys and sensitive credentials in the MailMuse AI project. Following these practices will help prevent accidental exposure of sensitive information in your codebase.

## Best Practices

### 1. Use Environment Variables

Always store API keys and sensitive credentials as environment variables, never hardcode them in your source files.

```javascript
// GOOD
const apiKey = process.env.MY_API_KEY;

// BAD
const apiKey = 'sk-1234abcd...'; // Never do this!
```

### 2. Use .env Files Locally

Store environment variables in a `.env` file for local development. This file should **never** be committed to your repository.

```
# .env file example
OPENAI_API_KEY=your-api-key-here
OPENROUTER_API_KEY=your-api-key-here
GROQ_API_KEY=your-api-key-here
```

### 3. Provide Example Templates

Include a `.env.example` file in your repository that shows which environment variables are needed, but with placeholder values.

```
# .env.example
OPENAI_API_KEY=your-openai-api-key
OPENROUTER_API_KEY=your-openrouter-api-key
GROQ_API_KEY=your-groq-api-key
```

### 4. Use .gitignore

Ensure your `.gitignore` file includes entries for all files that might contain sensitive information:

```
# .gitignore
.env
.env.local
.env.*.local
*.pem
```

### 5. Use Fallback Values

When accessing environment variables, provide safe fallback values for development:

```javascript
const apiKey = process.env.MY_API_KEY || 'your-api-key-here';
```

### 6. Environment Variables in Deployment

#### Netlify

Set environment variables in the Netlify dashboard:
1. Go to Site settings > Build & deploy > Environment
2. Add environment variables needed by your application

#### Vercel

Set environment variables in the Vercel dashboard:
1. Go to Project Settings > Environment Variables
2. Add environment variables needed by your application

### 7. Secure API Key Storage in Browser

For client-side applications, consider these approaches:

1. **Backend Proxy**: Route API calls through your backend to avoid exposing keys in frontend code
2. **Session Storage**: For temporary storage during user session
3. **Encrypted Storage**: Use encryption before storing sensitive data in localStorage

### 8. Regular Rotation

Regularly rotate API keys, especially after:
- Team member departures
- Potential security incidents
- Extended periods (e.g., every 90 days)

### 9. Least Privilege

Use API keys with the minimum permissions required for your application.

### 10. Monitor for Exposed Secrets

Regularly scan your codebase for accidentally committed secrets using tools like:
- Git hooks
- GitHub secret scanning
- GitGuardian

## What to Do If Keys Are Exposed

If you accidentally commit API keys or other secrets:

1. **Revoke the exposed keys immediately** through the respective service provider
2. **Generate new keys** to replace the exposed ones
3. **Update environment variables** in all deployment environments
4. **Consider using Git history rewriting** as a last resort to remove secrets from history
   ```bash
   git filter-branch --force --index-filter "git rm --cached --ignore-unmatch path/to/file" --prune-empty --tag-name-filter cat -- --all
   ```
   Note: This should be used with caution as it rewrites Git history

## Conclusion

Securely managing API keys is essential for maintaining the security of your application and the services it uses. By following these best practices, you can minimize the risk of exposing sensitive credentials in your codebase.