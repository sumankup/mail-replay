#!/bin/bash

# Colors for output
GREEN="\033[0;32m"
YELLOW="\033[1;33m"
BLUE="\033[0;34m"
RED="\033[0;31m"
NC="\033[0m" # No Color

echo -e "${BLUE}=== GitHub to Netlify Connection Helper ===${NC}\n"

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo -e "${YELLOW}Netlify CLI not found. Installing...${NC}"
    npm install -g netlify-cli
    
    # Check if installation was successful
    if ! command -v netlify &> /dev/null; then
        echo -e "${RED}Failed to install Netlify CLI. Please install it manually with 'npm install -g netlify-cli'${NC}"
        exit 1
    fi
    echo -e "${GREEN}Netlify CLI installed successfully.${NC}"
fi

# Check if Git is installed
if ! command -v git &> /dev/null; then
    echo -e "${RED}Error: Git is not installed. Please install Git first.${NC}"
    echo "Visit https://git-scm.com/downloads for installation instructions."
    exit 1
fi

# Check if we're in a Git repository
if [ ! -d ".git" ]; then
    echo -e "${YELLOW}Warning: This directory is not a Git repository.${NC}"
    echo -e "You need to initialize a Git repository and push it to GitHub first."
    echo -e "Please refer to GITHUB_SETUP.md for instructions."
    
    read -p "Do you want to initialize a Git repository now? (y/n): " init_git
    if [ "$init_git" = "y" ]; then
        echo -e "\n${GREEN}Initializing Git repository...${NC}"
        git init
        echo -e "${GREEN}Git repository initialized.${NC}"
        
        # Create .gitignore if it doesn't exist
        if [ ! -f ".gitignore" ]; then
            echo -e "\n${GREEN}Creating .gitignore file...${NC}"
            cat > .gitignore << 'EOL'
# Dependencies
node_modules/

# Environment variables
.env

# Database files
*.db
*.sqlite

# Logs
logs/
*.log
npm-debug.log*
EOL
            echo -e "${GREEN}.gitignore file created.${NC}"
        fi
        
        # Add files to Git
        echo -e "\n${GREEN}Adding files to Git...${NC}"
        git add .
        echo -e "${GREEN}Files added to Git.${NC}"
        
        # Commit files
        echo -e "\n${BLUE}Enter a commit message for your initial commit:${NC}"
        read -p "Commit message (default: 'Initial commit'): " commit_message
        commit_message=${commit_message:-"Initial commit"}
        
        git commit -m "$commit_message"
        echo -e "${GREEN}Files committed.${NC}"
        
        # Set up GitHub repository
        echo -e "\n${BLUE}Do you want to connect to a GitHub repository? (y/n): ${NC}"
        read -p "" setup_github
        
        if [ "$setup_github" = "y" ]; then
            echo -e "\n${BLUE}Enter your GitHub username:${NC}"
            read -p "Username: " github_username
            
            echo -e "\n${BLUE}Enter your repository name:${NC}"
            read -p "Repository name (default: mailmuse-ai): " repo_name
            repo_name=${repo_name:-"mailmuse-ai"}
            
            echo -e "\n${YELLOW}Please create a repository named '$repo_name' on GitHub if you haven't already.${NC}"
            echo -e "Go to: https://github.com/new"
            read -p "Press Enter when you've created the repository... " -r
            
            # Add GitHub remote
            echo -e "\n${GREEN}Adding GitHub remote...${NC}"
            git remote add origin "https://github.com/$github_username/$repo_name.git"
            echo -e "${GREEN}GitHub remote added.${NC}"
            
            # Push to GitHub
            echo -e "\n${BLUE}Pushing to GitHub...${NC}"
            git push -u origin master 2>/dev/null || git push -u origin main
            
            if [ $? -eq 0 ]; then
                echo -e "${GREEN}Successfully pushed to GitHub!${NC}"
            else
                echo -e "${RED}Failed to push to GitHub. Please check your repository settings and try again.${NC}"
                exit 1
            fi
        else
            echo -e "\n${YELLOW}Skipping GitHub setup. You'll need to connect to GitHub before continuing with Netlify.${NC}"
            exit 0
        fi
    else
        echo -e "\n${YELLOW}Skipping Git initialization. Please set up Git and GitHub before continuing.${NC}"
        exit 0
    fi
fi

# Check if the repository has a remote named origin
if ! git remote | grep -q "origin"; then
    echo -e "${YELLOW}Warning: This Git repository is not connected to a remote repository.${NC}"
    echo -e "You need to connect it to GitHub first."
    exit 1
fi

# Get the GitHub repository URL
github_url=$(git remote get-url origin)
if [[ ! $github_url == *"github.com"* ]]; then
    echo -e "${YELLOW}Warning: The remote repository doesn't appear to be on GitHub.${NC}"
    echo -e "Netlify can connect to GitHub, GitLab, or Bitbucket repositories."
    read -p "Continue anyway? (y/n): " continue_anyway
    if [ "$continue_anyway" != "y" ]; then
        exit 1
    fi
fi

# Check if user is logged in to Netlify
echo -e "\n${BLUE}Checking Netlify authentication...${NC}"
netlify status &> /dev/null
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}You need to log in to Netlify.${NC}"
    netlify login
    
    # Check if login was successful
    netlify status &> /dev/null
    if [ $? -ne 0 ]; then
        echo -e "${RED}Failed to log in to Netlify. Please try again.${NC}"
        exit 1
    fi
    echo -e "${GREEN}Successfully logged in to Netlify.${NC}"
else
    echo -e "${GREEN}Already logged in to Netlify.${NC}"
fi

# Check if netlify.toml exists
if [ ! -f "netlify.toml" ]; then
    echo -e "\n${YELLOW}netlify.toml not found. Creating a basic configuration...${NC}"
    cat > netlify.toml << 'EOL'
[build]
  publish = "public"
  command = "npm install"

[[redirects]]
  from = "/api/*"
  to = "https://your-backend-api.com/api/:splat"
  status = 200
  force = true

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[headers]
  for = "/*"
    [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
EOL
    echo -e "${GREEN}netlify.toml created.${NC}"
    echo -e "${YELLOW}Note: You should update the API URL in netlify.toml to point to your backend.${NC}"
fi

# Initialize Netlify site
echo -e "\n${BLUE}Initializing Netlify site...${NC}"
echo -e "${YELLOW}You'll be prompted to configure your site settings.${NC}"
echo -e "${YELLOW}Make sure to select the following options:${NC}"
echo -e "  - Create & configure a new site"
echo -e "  - Select your team"
echo -e "  - Enter a site name (or accept the generated one)"
echo -e "  - Set the publish directory to 'public'"
echo -e "  - Leave the build command empty or set to 'npm install' if needed"

read -p "Press Enter to continue... " -r

# Run Netlify init
netlify init

if [ $? -eq 0 ]; then
    echo -e "\n${GREEN}Successfully initialized Netlify site!${NC}"
    echo -e "${BLUE}Your site is now connected to your GitHub repository.${NC}"
    echo -e "${BLUE}Any changes pushed to your main branch will automatically be deployed.${NC}"
    
    # Get the Netlify site URL
    site_url=$(netlify status | grep -o 'https://[^ ]*netlify.app')
    if [ ! -z "$site_url" ]; then
        echo -e "\n${GREEN}Your site is live at: ${NC}$site_url"
    fi
    
    echo -e "\n${YELLOW}Next steps:${NC}"
    echo -e "1. Update the API URL in netlify.toml to point to your backend"
    echo -e "2. Push changes to GitHub to trigger automatic deployments"
    echo -e "3. Configure a custom domain in the Netlify dashboard if needed"
    echo -e "4. For more information, see GITHUB_TO_NETLIFY.md and NETLIFY_DEPLOYMENT.md"
else
    echo -e "\n${RED}Failed to initialize Netlify site. Please try again or use the Netlify web interface.${NC}"
    echo -e "${YELLOW}Visit https://app.netlify.com/start to connect your GitHub repository manually.${NC}"
fi