# GitHub to Netlify Connection Troubleshooting Guide

This guide addresses common issues that may occur when connecting your GitHub repository to Netlify for continuous deployment.

## Connection Issues

### GitHub Authorization Failed

**Symptoms:**
- Error message during GitHub authorization
- Unable to select repositories
- "Access denied" errors

**Solutions:**
1. **Check GitHub Permissions:**
   - Ensure you have admin access to the repository
   - Verify organization permissions if it's an organization repository

2. **Re-authorize Netlify:**
   - Go to Netlify User Settings > Applications
   - Revoke access for Netlify
   - Reconnect and authorize again

3. **Check GitHub OAuth Settings:**
   - Visit GitHub Settings > Applications > Authorized OAuth Apps
   - Verify Netlify has the necessary permissions

### Repository Not Showing in Netlify

**Symptoms:**
- Repository doesn't appear in the list when connecting
- Only some repositories are visible

**Solutions:**
1. **Refresh Repository List:**
   - Click "Refresh list" in the repository selection dialog

2. **Check Repository Visibility:**
   - Ensure the repository is not archived
   - Verify you have the correct permissions

3. **Update GitHub App Installation:**
   - Go to GitHub Settings > Applications > Installed GitHub Apps
   - Find Netlify and click "Configure"
   - Make sure the repository is included in the installation

## Build and Deployment Issues

### Build Fails After Connection

**Symptoms:**
- Successful connection but build fails
- Error messages in the Netlify deploy log

**Solutions:**
1. **Check Build Command:**
   - Verify the build command in `netlify.toml` or site settings
   - Ensure all dependencies are properly listed in package.json

2. **Verify Build Environment:**
   - Check if your project requires specific Node.js versions
   - Set environment variables if needed

3. **Test Build Locally:**
   - Run the same build command locally to identify issues
   - Use `netlify build` with the Netlify CLI to simulate the build environment

### Changes Not Deploying

**Symptoms:**
- Push to GitHub doesn't trigger a new deployment
- Netlify dashboard shows no new deploys

**Solutions:**
1. **Check Webhook Status:**
   - Go to GitHub repository settings > Webhooks
   - Verify the Netlify webhook exists and shows recent deliveries
   - Check for any failed webhook deliveries

2. **Verify Branch Settings:**
   - Check that you're pushing to the branch configured for deployment
   - Confirm production branch settings in Netlify

3. **Manual Trigger:**
   - Try triggering a manual deploy from the Netlify dashboard
   - If manual deploy works, focus on webhook/GitHub connection issues

## Configuration Issues

### Missing or Incorrect netlify.toml

**Symptoms:**
- Unexpected build behavior
- Wrong publish directory
- Missing redirects or headers

**Solutions:**
1. **Verify File Location:**
   - Ensure `netlify.toml` is in the root of your repository

2. **Check Syntax:**
   - Validate the TOML syntax
   - Use the Netlify configuration validator if available

3. **Compare with Documentation:**
   - Review the [Netlify configuration documentation](https://docs.netlify.com/configure-builds/file-based-configuration/)
   - Ensure all required fields are present

### Environment Variables Not Working

**Symptoms:**
- Application can't access API keys or other variables
- Build process fails due to missing variables

**Solutions:**
1. **Check Variable Names:**
   - Verify the exact spelling and case of environment variables

2. **Confirm Variable Setup:**
   - Check if variables are set in the Netlify UI under Site settings > Build & deploy > Environment
   - Ensure sensitive variables are not committed to the repository

3. **Context-Specific Variables:**
   - If using context-specific variables, verify the context is correct
   - Check for conflicts between UI-defined and file-defined variables

## API and Backend Connection Issues

### CORS Errors

**Symptoms:**
- Console errors about CORS policy
- API requests fail from the deployed site

**Solutions:**
1. **Check Backend CORS Configuration:**
   - Ensure your API allows requests from your Netlify domain
   - Add both the main domain and the Netlify subdomain to allowed origins

2. **Use Netlify Redirects:**
   - Set up proxying through Netlify redirects to avoid CORS issues
   - Example in `netlify.toml`:
     ```toml
     [[redirects]]
       from = "/api/*"
       to = "https://your-api.com/api/:splat"
       status = 200
     ```

3. **Verify Request Headers:**
   - Check that your frontend code is not adding problematic headers
   - Use the Network tab in browser dev tools to inspect requests

### API URL Configuration

**Symptoms:**
- API requests go to wrong URL
- 404 errors on API endpoints

**Solutions:**
1. **Check Environment-Specific URLs:**
   - Ensure your code uses different API URLs for development and production
   - Use environment variables to configure the API URL

2. **Verify Redirects:**
   - If using Netlify redirects, check the redirect rules
   - Test redirects using the Netlify playground

3. **Update API Configuration:**
   - Make sure your frontend code is using the correct API URL
   - Consider creating a configuration file that's generated during build

## Continuous Deployment Issues

### Automatic Deploys Not Working

**Symptoms:**
- Changes pushed to GitHub don't trigger builds
- No new deployments in Netlify

**Solutions:**
1. **Check Auto-Deploy Setting:**
   - Verify that auto-publish is enabled in Netlify site settings

2. **Inspect GitHub Webhooks:**
   - Go to GitHub repository settings > Webhooks
   - Check if the Netlify webhook exists and is active
   - Look for failed deliveries or error responses

3. **Branch Configuration:**
   - Ensure you're pushing to the branch configured for deployment
   - Check branch deploy settings in Netlify

### Deploy Previews Not Working

**Symptoms:**
- Pull requests don't generate preview deployments
- No preview links in GitHub PR comments

**Solutions:**
1. **Check Deploy Preview Settings:**
   - Verify deploy previews are enabled in Netlify settings

2. **GitHub App Installation:**
   - Ensure the Netlify GitHub App is properly installed
   - Check permissions for PR access

3. **Branch Restrictions:**
   - Check if there are any branch restrictions preventing previews

## Account and Access Issues

### Team Access Problems

**Symptoms:**
- Team members can't access the Netlify site
- Permission errors when trying to modify settings

**Solutions:**
1. **Check Team Member Roles:**
   - Verify team members have appropriate roles in Netlify
   - Update permissions if necessary

2. **GitHub Team Sync:**
   - If using team sync, check GitHub team permissions
   - Ensure GitHub and Netlify teams are properly linked

3. **Billing Plan Limitations:**
   - Verify your Netlify plan supports the number of team members

## Diagnostic Steps

### Checking Netlify Status

```bash
# If you have Netlify CLI installed
npm install -g netlify-cli  # Install if needed

# Check site status
netlify status

# List recent deploys
netlify deploy:list

# Check build logs
netlify sites:list
# Note the site ID, then
netlify api listSiteDeploys --data '{"site_id":"your-site-id"}'
```

### Testing GitHub Connection

```bash
# Check if GitHub remote is set up correctly
git remote -v

# Verify webhook (requires GitHub CLI)
github api repos/{owner}/{repo}/hooks
```

### Running the Test Script

Use the provided `test-github-netlify.sh` script to diagnose common issues:

```bash
./test-github-netlify.sh
```

## Getting Help

If you've tried the solutions above and are still experiencing issues:

1. **Netlify Support:**
   - Visit the [Netlify Support Forum](https://answers.netlify.com/)
   - Contact Netlify support through your dashboard

2. **GitHub Support:**
   - Check [GitHub Status](https://www.githubstatus.com/) for service disruptions
   - Review GitHub documentation on [OAuth Apps](https://docs.github.com/en/developers/apps/building-oauth-apps)

3. **Community Resources:**
   - Search for similar issues on Stack Overflow
   - Check the Netlify community forums

---

Remember that most connection issues between GitHub and Netlify are related to permissions, webhooks, or configuration files. By systematically checking each component, you should be able to identify and resolve the problem.