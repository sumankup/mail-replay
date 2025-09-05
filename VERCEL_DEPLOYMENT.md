# Deploying MailMuse AI on Vercel

This guide will walk you through the process of deploying your MailMuse AI frontend on Vercel.

## Prerequisites

1. A [Vercel account](https://vercel.com/signup) (you can sign up with GitHub, GitLab, or email)
2. Your MailMuse AI project code pushed to a Git repository (GitHub, GitLab, or Bitbucket)
3. Node.js installed on your local machine

## Option 1: Deploy via Vercel Dashboard (Recommended for Beginners)

### Step 1: Connect Your Repository

1. Log in to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Click the "New Project" button
3. Import your Git repository:
   - Select your Git provider (GitHub, GitLab, or Bitbucket)
   - Authorize Vercel to access your repositories if prompted
   - Select your MailMuse AI repository from the list

### Step 2: Configure Project Settings

1. Configure your project with the following settings:
   - **Framework Preset**: Select "Other" (since this is a static site)
   - **Root Directory**: Leave as `.` (project root)
   - **Build Command**: Leave blank (for static site) or use `npm install` if needed
   - **Output Directory**: `public` (where your static files are located)

2. Environment Variables (if needed):
   - Click "Environment Variables" to expand the section
   - Add any required environment variables for your frontend
   - For example, you might add `API_URL` pointing to your backend API

### Step 3: Deploy

1. Click the "Deploy" button
2. Vercel will build and deploy your project
3. Once complete, you'll receive a deployment URL (e.g., `https://mailmuse-ai.vercel.app`)

## Option 2: Deploy via Vercel CLI

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Login to Vercel

```bash
vercel login
```

### Step 3: Configure and Deploy

Navigate to your project directory and run:

```bash
vercel
```

Follow the interactive prompts:

1. Set up and deploy? `y`
2. Which scope? Select your account or team
3. Link to existing project? `n` (for first-time deployment)
4. What's your project name? `mailmuse-ai` (or your preferred name)
5. In which directory is your code located? `./` (or specify if different)
6. Want to override settings? `y`
7. Build Command: Leave empty for static site or use `npm install` if needed
8. Output Directory: `public`
9. Development Command: Leave empty

The CLI will deploy your project and provide you with a deployment URL.

## Creating a vercel.json Configuration File

For more control over your deployment, create a `vercel.json` file in your project root:

```json
{
  "version": 2,
  "builds": [
    { "src": "public/**", "use": "@vercel/static" }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "https://your-backend-api.com/api/$1" },
    { "src": "/(.*)", "dest": "/public/$1" },
    { "handle": "filesystem" },
    { "src": "/.*", "dest": "/public/index.html" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:;" }
      ]
    }
  ]
}
```

Replace `https://your-backend-api.com/api/$1` with your actual backend API URL.

## Connecting to Your Backend API

Since Vercel hosts static frontends, you'll need to deploy your Node.js backend separately. Options include:

1. **Vercel Serverless Functions**: For simple APIs
2. **Separate hosting**: Deploy your Express backend on platforms like:
   - Heroku
   - DigitalOcean
   - AWS
   - Google Cloud Run
   - Railway

Update the API configuration in your frontend to point to your deployed backend:

```javascript
// public/js/vercel-api-config.js
const API_CONFIG = {
  BASE_URL: "https://your-backend-api.com",
  ENDPOINTS: {
    AUTH: "/api/auth",
    USERS: "/api/users",
    TONES: "/api/tones",
    AI: "/api/ai",
    HISTORY: "/api/history"
  }
};

export default API_CONFIG;
```

## Setting Up Custom Domains

1. From your Vercel project dashboard, click "Settings" > "Domains"
2. Enter your domain name (e.g., `mailmuse.yourdomain.com`)
3. Follow the instructions to configure DNS settings with your domain provider
4. Vercel will automatically provision an SSL certificate

## Continuous Deployment

Vercel automatically sets up continuous deployment from your Git repository:

1. Every push to your main branch triggers a production deployment
2. Pull requests create preview deployments for testing before merging

To disable automatic deployments:
1. Go to your project settings
2. Navigate to "Git Integration"
3. Toggle off "Enable automatic deployments"

## Environment Variables

Manage environment variables in the Vercel dashboard:

1. Go to your project settings
2. Click on "Environment Variables"
3. Add variables for different environments (Production, Preview, Development)

## Troubleshooting

### CORS Issues

If you encounter CORS errors when your frontend tries to access your backend API:

1. Ensure your backend has proper CORS headers:

```javascript
app.use(cors({
  origin: ["https://your-vercel-app.vercel.app", "https://your-custom-domain.com"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
```

### API Connection Issues

If your frontend can't connect to your backend:

1. Verify the API URL in your configuration
2. Check that your backend is running and accessible
3. Ensure your API routes in `vercel.json` are correctly configured

### Build Failures

If your deployment fails:

1. Check the build logs in the Vercel dashboard
2. Verify that all required files are included in your repository
3. Test your build process locally before deploying

## Monitoring and Analytics

Vercel provides built-in analytics and monitoring:

1. Visit your project dashboard
2. Click on "Analytics" to view:
   - Page views
   - Performance metrics
   - Error rates

## Important Notes

1. **Frontend Only**: This guide covers deploying the frontend portion of MailMuse AI. The backend needs to be deployed separately.

2. **Environment Variables**: Never commit sensitive information like API keys to your repository. Always use Vercel's environment variables feature.

3. **Database**: If your application uses a database, you'll need to set up and configure it separately.

4. **Serverless Limitations**: If using Vercel's serverless functions for backend functionality, be aware of their limitations (execution time, payload size, etc.).

---

For more information, refer to the [official Vercel documentation](https://vercel.com/docs).