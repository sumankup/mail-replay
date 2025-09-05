#!/bin/bash

# Simple script to deploy MailMuse AI to Netlify

echo "🚀 Starting Netlify deployment process..."

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "📦 Netlify CLI not found. Installing..."
    npm install netlify-cli -g
fi

# Ensure we're logged in
echo "🔑 Checking Netlify authentication..."
netlify status || netlify login

# Copy index.html to public directory if it doesn't exist there
if [ ! -f "public/index.html" ]; then
    echo "📋 Copying index.html to public directory..."
    cp index.html public/
fi

# Copy styles.css to public directory if it doesn't exist there
if [ ! -f "public/styles.css" ]; then
    echo "🎨 Copying styles.css to public directory..."
    cp styles.css public/
fi

# Copy manifest.json to public directory if it doesn't exist there
if [ ! -f "public/manifest.json" ]; then
    echo "📱 Copying manifest.json to public directory..."
    cp manifest.json public/
fi

# Copy script.js to public directory if it doesn't exist there
if [ ! -f "public/script.js" ]; then
    echo "📜 Copying script.js to public directory..."
    cp script.js public/
fi

# Deploy to Netlify
echo "🚀 Deploying to Netlify..."
netlify deploy --prod

echo "✅ Deployment process completed!"
echo "📝 Remember to update your API endpoint in the Netlify configuration."