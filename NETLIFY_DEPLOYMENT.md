# Deploying MailMuse AI to Netlify

This guide will walk you through deploying the MailMuse AI application to Netlify, focusing on the frontend static assets. The backend will need to be deployed separately to a service that supports Node.js applications.

## Prerequisites

1. A [Netlify account](https://app.netlify.com/signup)
2. Git repository with your project (GitHub, GitLab, or Bitbucket)
3. Backend API deployed separately (Heroku, Render, Railway, etc.)

## Step 1: Prepare Your Project

### Update API Endpoint

Before deploying, make sure your frontend code points to the correct backend API URL:

1. Update the API URL in your frontend code (in `public/js/api-service.js` or similar)
2. Update the redirect in `netlify.toml` to point to your deployed backend:

```toml
[[redirects]]
  from = "/api/*"
  to = "https://your-backend-api-url.com/api/:splat"
  status = 200
  force = true
```

## Step 2: Deploy to Netlify

### Option A: Deploy via Netlify UI (Recommended for First-time Users)

1. Log in to your [Netlify account](https://app.netlify.com/)
2. Click "New site from Git"
3. Connect to your Git provider (GitHub, GitLab, or Bitbucket)
4. Select your repository
5. Configure build settings:
   - Build command: `npm install` (or leave blank since we're deploying static files)
   - Publish directory: `public`
6. Click "Deploy site"

### Option B: Deploy via Netlify CLI

1. Install Netlify CLI:
   ```bash
   npm install netlify-cli -g
   ```

2. Login to Netlify:
   ```bash
   netlify login
   ```

3. Initialize your site:
   ```bash
   netlify init
   ```

4. Deploy your site:
   ```bash
   netlify deploy --prod
   ```

## Step 3: Configure Environment Variables

If your frontend needs environment variables:

1. Go to your site dashboard in Netlify
2. Navigate to Site settings > Build & deploy > Environment
3. Add environment variables needed by your frontend

## Step 4: Set Up Custom Domain (Optional)

1. Go to your site dashboard in Netlify
2. Navigate to Site settings > Domain management
3. Click "Add custom domain"
4. Follow the instructions to configure your domain

## Step 5: Enable HTTPS

Netlify automatically provisions SSL certificates for your site. Ensure HTTPS is enabled:

1. Go to your site dashboard
2. Navigate to Site settings > Domain management > HTTPS
3. Ensure "Netlify managed certificate" is selected

## Step 6: Test Your Deployment

1. Visit your Netlify URL (or custom domain if configured)
2. Test all functionality to ensure it works with your deployed backend
3. Test the PWA features (installation, offline mode)

## Handling Backend Deployment

Since this is a full-stack application with a Node.js backend, you'll need to deploy the backend separately:

1. Deploy your Node.js backend to a service like Heroku, Render, Railway, or similar
2. Configure environment variables on your backend hosting service
3. Update the API URL in your Netlify configuration to point to your backend

## Troubleshooting

### CORS Issues

If you encounter CORS errors:

1. Ensure your backend CORS configuration includes your Netlify domain:

```javascript
app.use(cors({
  origin: ['https://your-netlify-site.netlify.app', 'https://your-custom-domain.com'],
  credentials: true
}));
```

### API Connection Issues

If the frontend can't connect to your API:

1. Check the redirect rules in `netlify.toml`
2. Verify your backend is running and accessible
3. Check browser console for specific error messages

### Database Issues

Since your application uses SQLite:

1. Ensure your backend hosting service supports file-based databases like SQLite
2. Consider migrating to a cloud database service (PostgreSQL, MySQL) for production

## Continuous Deployment

Netlify supports continuous deployment from your Git repository:

1. Any push to your main branch will trigger a new deployment
2. You can configure branch deploys for preview environments

---

For more information, refer to the [Netlify documentation](https://docs.netlify.com/).