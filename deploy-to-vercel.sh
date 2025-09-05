#!/bin/bash

# Colors for output
GREEN="\033[0;32m"
YELLOW="\033[1;33m"
BLUE="\033[0;34m"
RED="\033[0;31m"
NC="\033[0m" # No Color

echo -e "${BLUE}=== MailMuse AI Vercel Deployment Script ===${NC}\n"

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}Vercel CLI not found. Installing...${NC}"
    npm install -g vercel
    
    # Check if installation was successful
    if ! command -v vercel &> /dev/null; then
        echo -e "${RED}Failed to install Vercel CLI. Please install it manually with 'npm install -g vercel'${NC}"
        exit 1
    fi
    echo -e "${GREEN}Vercel CLI installed successfully.${NC}"
fi

# Check if user is logged in to Vercel
echo -e "${BLUE}Checking Vercel authentication...${NC}"
vercel whoami &> /dev/null
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}You need to log in to Vercel.${NC}"
    vercel login
    
    # Check if login was successful
    vercel whoami &> /dev/null
    if [ $? -ne 0 ]; then
        echo -e "${RED}Failed to log in to Vercel. Please try again.${NC}"
        exit 1
    fi
    echo -e "${GREEN}Successfully logged in to Vercel.${NC}"
else
    echo -e "${GREEN}Already logged in to Vercel.${NC}"
fi

# Check if we're in the project directory
if [ ! -f "index.html" ] && [ ! -d "public" ]; then
    echo -e "${YELLOW}Warning: This doesn't appear to be the MailMuse AI project directory.${NC}"
    echo -e "Make sure you're running this script from the project root directory."
    read -p "Continue anyway? (y/n): " continue_anyway
    if [ "$continue_anyway" != "y" ]; then
        exit 1
    fi
fi

# Create vercel.json if it doesn't exist
if [ ! -f "vercel.json" ]; then
    echo -e "\n${BLUE}Creating vercel.json configuration file...${NC}"
    cat > vercel.json << 'EOL'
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
        { "key": "X-XSS-Protection", "value": "1; mode=block" }
      ]
    }
  ]
}
EOL
    echo -e "${GREEN}vercel.json created.${NC}"
    echo -e "${YELLOW}Note: You should update the API URL in vercel.json to point to your backend.${NC}"
fi

# Ensure public directory exists
if [ ! -d "public" ]; then
    echo -e "\n${BLUE}Creating public directory...${NC}"
    mkdir -p public
    echo -e "${GREEN}Public directory created.${NC}"
fi

# Copy main files to public directory if they're not already there
if [ -f "index.html" ] && [ ! -f "public/index.html" ]; then
    echo -e "\n${BLUE}Copying index.html to public directory...${NC}"
    cp index.html public/
    echo -e "${GREEN}index.html copied.${NC}"
fi

if [ -f "styles.css" ] && [ ! -f "public/styles.css" ]; then
    echo -e "${BLUE}Copying styles.css to public directory...${NC}"
    cp styles.css public/
    echo -e "${GREEN}styles.css copied.${NC}"
fi

if [ -f "script.js" ] && [ ! -f "public/script.js" ]; then
    echo -e "${BLUE}Copying script.js to public directory...${NC}"
    cp script.js public/
    echo -e "${GREEN}script.js copied.${NC}"
fi

if [ -f "manifest.json" ] && [ ! -f "public/manifest.json" ]; then
    echo -e "${BLUE}Copying manifest.json to public directory...${NC}"
    cp manifest.json public/
    echo -e "${GREEN}manifest.json copied.${NC}"
fi

if [ -f "service-worker.js" ] && [ ! -f "public/service-worker.js" ]; then
    echo -e "${BLUE}Copying service-worker.js to public directory...${NC}"
    cp service-worker.js public/
    echo -e "${GREEN}service-worker.js copied.${NC}"
fi

# Create API config for Vercel if it doesn't exist
if [ ! -d "public/js" ]; then
    mkdir -p public/js
fi

if [ ! -f "public/js/vercel-api-config.js" ]; then
    echo -e "\n${BLUE}Creating API configuration for Vercel...${NC}"
    cat > public/js/vercel-api-config.js << 'EOL'
// API Configuration for Vercel deployment
const API_CONFIG = {
  BASE_URL: "https://your-backend-api.com", // Replace with your actual backend URL
  ENDPOINTS: {
    AUTH: "/api/auth",
    USERS: "/api/users",
    TONES: "/api/tones",
    AI: "/api/ai",
    HISTORY: "/api/history"
  }
};

export default API_CONFIG;
EOL
    echo -e "${GREEN}API configuration created.${NC}"
    echo -e "${YELLOW}Note: Update the BASE_URL in public/js/vercel-api-config.js with your actual backend URL.${NC}"
fi

# Ask if user wants to deploy now
echo -e "\n${BLUE}Ready to deploy to Vercel.${NC}"
read -p "Do you want to deploy now? (y/n): " deploy_now

if [ "$deploy_now" = "y" ]; then
    echo -e "\n${GREEN}Deploying to Vercel...${NC}"
    vercel --prod
    
    if [ $? -eq 0 ]; then
        echo -e "\n${GREEN}Deployment successful!${NC}"
        echo -e "${YELLOW}Note: Remember to update your API configuration to point to your backend.${NC}"
    else
        echo -e "\n${RED}Deployment failed. Please check the error messages above.${NC}"
    fi
else
    echo -e "\n${YELLOW}Deployment skipped. You can deploy later by running 'vercel --prod'${NC}"
fi

echo -e "\n${BLUE}For more information on Vercel deployment, see VERCEL_DEPLOYMENT.md${NC}"