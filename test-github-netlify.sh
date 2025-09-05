#!/bin/bash

# Script to test GitHub to Netlify connection
# This script helps verify that your GitHub repository is properly connected to Netlify
# and that continuous deployment is working correctly.

echo "===== GitHub to Netlify Connection Test ====="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "Error: Git is not installed. Please install Git first."
    exit 1
fi

# Check if netlify-cli is installed
if ! command -v netlify &> /dev/null; then
    echo "Netlify CLI is not installed. Would you like to install it? (y/n)"
    read -r install_netlify
    if [[ "$install_netlify" =~ ^[Yy]$ ]]; then
        echo "Installing Netlify CLI..."
        npm install -g netlify-cli
    else
        echo "Netlify CLI is required for some tests. Continuing with limited functionality."
    fi
fi

# Check if we're in a git repository
if ! git rev-parse --is-inside-work-tree &> /dev/null; then
    echo "Error: Not in a Git repository. Please run this script from within your Git repository."
    exit 1
fi

# Get repository information
repo_url=$(git config --get remote.origin.url)
if [ -z "$repo_url" ]; then
    echo "Warning: No remote repository found. Have you connected your local repository to GitHub?"
else
    echo "✓ GitHub repository connected: $repo_url"
    
    # Extract repo name from URL
    if [[ $repo_url == *github.com* ]]; then
        repo_name=$(echo $repo_url | sed -n 's/.*github.com[:\/]\([^\/]*\/[^\/]*\).*/\1/p' | sed 's/\.git$//')
        echo "  Repository: $repo_name"
    fi
fi

# Check for netlify.toml
if [ -f "netlify.toml" ]; then
    echo "✓ netlify.toml file found"
    
    # Check basic configuration in netlify.toml
    if grep -q "\[build\]" netlify.toml; then
        echo "  Build configuration found in netlify.toml"
    else
        echo "  Warning: No build configuration found in netlify.toml"
    fi
    
    # Check for publish directory
    publish_dir=$(grep "publish" netlify.toml | head -1 | sed -n 's/.*publish *= *"\([^"]*\)".*/\1/p')
    if [ -n "$publish_dir" ]; then
        echo "  Publish directory: $publish_dir"
        
        # Check if publish directory exists
        if [ -d "$publish_dir" ]; then
            echo "  ✓ Publish directory exists"
        else
            echo "  Warning: Publish directory '$publish_dir' does not exist"
        fi
    else
        echo "  Warning: No publish directory specified in netlify.toml"
    fi
else
    echo "Warning: netlify.toml file not found. This file is recommended for Netlify configuration."
fi

# Check Netlify site connection if Netlify CLI is installed
if command -v netlify &> /dev/null; then
    echo ""
    echo "Checking Netlify site connection..."
    
    # Check if user is logged in to Netlify
    netlify status &> /dev/null
    if [ $? -eq 0 ]; then
        echo "✓ Logged in to Netlify"
        
        # Check if site is linked
        site_info=$(netlify status 2>&1)
        if [[ $site_info == *"Not linked"* ]]; then
            echo "Warning: This directory is not linked to a Netlify site"
            echo "Run 'netlify link' to connect this directory to a Netlify site"
        else
            site_name=$(echo "$site_info" | grep "Site:" | sed 's/Site: *//')
            if [ -n "$site_name" ]; then
                echo "✓ Connected to Netlify site: $site_name"
                
                # Get deployment status
                echo ""
                echo "Fetching recent deployments..."
                netlify deploy:list | head -5
            fi
        fi
    else
        echo "Not logged in to Netlify. Run 'netlify login' to authenticate."
    fi
fi

# Test file for deployment
echo ""
echo "Would you like to create a test file to verify continuous deployment? (y/n)"
read -r create_test

if [[ "$create_test" =~ ^[Yy]$ ]]; then
    test_file="netlify-github-test.md"
    timestamp=$(date)
    
    echo "# GitHub to Netlify Test" > "$test_file"
    echo "This file was created on $timestamp to test the GitHub to Netlify continuous deployment." >> "$test_file"
    echo "" >> "$test_file"
    echo "If you can see this file on your Netlify site, the connection is working correctly!" >> "$test_file"
    
    echo "Created test file: $test_file"
    echo ""
    echo "To complete the test:"
    echo "1. Add this file to git: git add $test_file"
    echo "2. Commit the file: git commit -m 'Test GitHub to Netlify connection'"
    echo "3. Push to GitHub: git push"
    echo "4. Check your Netlify dashboard for a new deployment"
    echo "5. Once deployed, verify the file appears on your site"
fi

echo ""
echo "===== Test Complete ====="
echo "For more detailed information about your Netlify site, visit the Netlify dashboard."
echo "If you encountered any issues, refer to the GITHUB_TO_NETLIFY.md guide."