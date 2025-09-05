# Connecting GitHub to Netlify

This guide will walk you through the process of connecting your GitHub repository to Netlify for continuous deployment of your MailMuse AI project.

## Prerequisites

1. Your MailMuse AI project code pushed to a GitHub repository (follow the instructions in `GITHUB_SETUP.md`)
2. A [Netlify account](https://app.netlify.com/signup) (you can sign up with your GitHub account)

## Step 1: Log in to Netlify

1. Go to [Netlify](https://app.netlify.com/)
2. Log in with your account or sign up if you haven't already

## Step 2: Connect to GitHub

1. From the Netlify dashboard, click the **"Add new site"** button
2. Select **"Import an existing project"**
3. Choose **"GitHub"** as your Git provider

![Connect to GitHub](https://docs.netlify.com/images/deploy-bitbucket-github-gitlab.png)

4. Authorize Netlify to access your GitHub account if prompted

## Step 3: Select Your Repository

1. You'll see a list of your GitHub repositories
2. Find and select your MailMuse AI repository
3. If you don't see your repository, you may need to configure Netlify's access to your GitHub account:
   - Click "Configure the Netlify app on GitHub"
   - Choose whether to give access to all repositories or just select repositories
   - Save your changes and return to Netlify

## Step 4: Configure Build Settings

Configure your build settings as follows:

1. **Branch to deploy**: `main` (or your default branch)
2. **Base directory**: Leave empty (project root)
3. **Build command**: Leave empty for static site deployment or use `npm install` if needed
4. **Publish directory**: `public`

![Build Settings](https://docs.netlify.com/images/configure-builds-site-settings.png)

## Step 5: Advanced Build Settings (Optional)

If you need to set environment variables:

1. Expand the **"Advanced build settings"** section
2. Click **"New variable"**
3. Add any environment variables your frontend needs
4. For example, you might add `API_URL` pointing to your backend API

## Step 6: Deploy Site

1. Click the **"Deploy site"** button
2. Netlify will start building and deploying your site
3. You can watch the deployment progress in real-time

## Step 7: Configure Domain Settings (Optional)

After deployment completes:

1. From your site overview, click **"Domain settings"**
2. You can use the default Netlify subdomain or set up a custom domain:
   - Click **"Add custom domain"**
   - Enter your domain name
   - Follow the instructions to configure your DNS settings

## Step 8: Enable Continuous Deployment

Continuous deployment is enabled by default. This means:

1. Every time you push changes to your GitHub repository's main branch, Netlify will automatically rebuild and redeploy your site
2. Pull requests will generate preview deployments (if enabled)

To customize these settings:

1. Go to **"Site settings"** > **"Build & deploy"** > **"Continuous deployment"**
2. Configure branch deploy settings and preview settings as needed

## Step 9: Configure Build Hooks (Optional)

If you want to trigger builds from external sources:

1. Go to **"Site settings"** > **"Build & deploy"** > **"Build hooks"**
2. Click **"Add build hook"**
3. Name your hook and select the branch to build
4. Save the generated URL to use with external services

## Step 10: Test the Continuous Deployment

1. Make a change to your code in your local repository
2. Commit and push the change to GitHub:
   ```bash
   git add .
   git commit -m "Test Netlify continuous deployment"
   git push origin main
   ```
3. Go to your Netlify dashboard and watch the automatic deployment process

## Troubleshooting

### Build Failures

If your build fails:

1. Check the build logs in the Netlify dashboard
2. Verify that your build settings are correct
3. Ensure all required files are in your repository

### GitHub Connection Issues

If Netlify can't connect to your GitHub repository:

1. Check your GitHub permissions
2. Ensure the Netlify app is properly installed on your GitHub account
3. Try disconnecting and reconnecting the GitHub integration

### API Connection Issues

If your frontend can't connect to your backend API:

1. Verify your API URL configuration
2. Check CORS settings on your backend
3. Ensure your API redirects in `netlify.toml` are correctly configured

## Additional Resources

- [Netlify Documentation](https://docs.netlify.com/)
- [GitHub Integration Guide](https://docs.netlify.com/configure-builds/repo-permissions-linking/)
- For more detailed information on Netlify deployment, refer to `NETLIFY_DEPLOYMENT.md`

---

By following this guide, you've set up continuous deployment from GitHub to Netlify for your MailMuse AI project. Now, whenever you push changes to your GitHub repository, they will automatically be deployed to your Netlify site.