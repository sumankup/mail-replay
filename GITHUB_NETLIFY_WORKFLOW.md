# GitHub and Netlify Workflow for MailMuse AI

This document provides a visual guide to understand the workflow between your local development environment, GitHub, and Netlify.

## Overall Workflow

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  Local Machine  │ --> │     GitHub      │ --> │     Netlify     │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
   Development           Version Control         Hosting/Deployment
```

## Detailed Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│ LOCAL DEVELOPMENT                                               │
│                                                                 │
│  ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐   │
│  │         │     │         │     │         │     │         │   │
│  │  Code   │ --> │  Test   │ --> │  Commit │ --> │  Push   │   │
│  │         │     │         │     │         │     │         │   │
│  └─────────┘     └─────────┘     └─────────┘     └─────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ GITHUB                                                          │
│                                                                 │
│  ┌─────────┐     ┌─────────┐     ┌─────────┐                   │
│  │         │     │         │     │         │                   │
│  │ Receive │ --> │ Store   │ --> │ Trigger │                   │
│  │ Code    │     │ Version │     │ Webhook │                   │
│  └─────────┘     └─────────┘     └─────────┘                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ NETLIFY                                                         │
│                                                                 │
│  ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐   │
│  │         │     │         │     │         │     │         │   │
│  │ Detect  │ --> │ Build   │ --> │ Deploy  │ --> │ Serve   │   │
│  │ Changes │     │ Site    │     │ Site    │     │ Content │   │
│  └─────────┘     └─────────┘     └─────────┘     └─────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Common Commands

### Local Development

```bash
# Clone repository (first time only)
git clone https://github.com/yourusername/mailmuse-ai.git

# Create a new branch for feature development
git checkout -b feature/new-feature

# Make changes to your code
# ...

# Check status of changes
git status

# Add changes to staging
git add .

# Commit changes
git commit -m "Add new feature"

# Push changes to GitHub
git push origin feature/new-feature
```

### GitHub

1. Create a Pull Request from your feature branch to main
2. Review code changes
3. Merge Pull Request

### Netlify

Netlify automatically detects changes to your main branch and deploys them.

## Frontend vs Backend Deployment

```
┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │
│  Frontend Code  │ --> │  Netlify        │
│  (Static Files) │     │  (Static Host)  │
│                 │     │                 │
└─────────────────┘     └─────────────────┘

┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │
│  Backend Code   │ --> │  Separate Host  │
│  (Node.js API)  │     │  (e.g. Heroku)  │
│                 │     │                 │
└─────────────────┘     └─────────────────┘
```

## Configuration Files

### netlify.toml

Controls how Netlify builds and deploys your site:

```toml
[build]
  publish = "public"
  command = "npm install"

[[redirects]]
  from = "/api/*"
  to = "https://your-backend-api.com/api/:splat"
  status = 200
```

### .gitignore

Controls which files are not tracked by Git:

```
node_modules/
.env
*.log
```

## Best Practices

1. **Use Branches**: Never commit directly to main
2. **Meaningful Commits**: Write clear commit messages
3. **Environment Variables**: Store secrets in Netlify environment settings, not in code
4. **Regular Updates**: Pull changes from main regularly
5. **Testing**: Test locally before pushing

## Troubleshooting

### GitHub Issues

- **Authentication Errors**: Check your credentials or use a personal access token
- **Merge Conflicts**: Pull latest changes from main and resolve conflicts locally

### Netlify Issues

- **Build Failures**: Check Netlify deploy logs
- **API Connection Issues**: Verify API URL and CORS settings
- **Environment Variables**: Ensure all required variables are set in Netlify dashboard

---

For more detailed instructions, refer to the `GITHUB_SETUP.md` and `NETLIFY_DEPLOYMENT.md` files.