# Git Commands Cheatsheet

A quick reference guide for common Git commands you'll need when working with your MailMuse AI project.

## Setup and Configuration

```bash
# Configure Git with your identity
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Initialize a new Git repository
git init

# Clone an existing repository
git clone https://github.com/yourusername/mailmuse-ai.git
```

## Basic Commands

```bash
# Check status of your working directory
git status

# Add files to staging area
git add filename.js          # Add specific file
git add .                    # Add all files

# Commit changes
git commit -m "Your commit message"

# View commit history
git log
git log --oneline           # Compact view
```

## Working with Remotes

```bash
# Add a remote repository
git remote add origin https://github.com/yourusername/mailmuse-ai.git

# View remote repositories
git remote -v

# Fetch changes from remote
git fetch origin

# Pull changes from remote (fetch + merge)
git pull origin main

# Push changes to remote
git push origin main
```

## Branching

```bash
# List all branches
git branch

# Create a new branch
git branch feature/new-feature

# Switch to a branch
git checkout feature/new-feature

# Create and switch to a new branch (shorthand)
git checkout -b feature/new-feature

# Merge a branch into current branch
git merge feature/new-feature

# Delete a branch
git branch -d feature/new-feature    # Safe delete (if merged)
git branch -D feature/new-feature    # Force delete
```

## Undoing Changes

```bash
# Discard changes in working directory
git checkout -- filename.js

# Unstage files
git reset filename.js

# Amend the last commit
git commit --amend -m "New commit message"

# Reset to a specific commit
git reset --soft HEAD~1      # Keep changes staged
git reset --mixed HEAD~1     # Unstage changes (default)
git reset --hard HEAD~1      # Discard changes (DANGEROUS)
```

## Stashing

```bash
# Stash changes temporarily
git stash

# List stashes
git stash list

# Apply most recent stash
git stash apply

# Apply specific stash
git stash apply stash@{2}

# Apply and remove most recent stash
git stash pop

# Remove a stash
git stash drop stash@{0}
```

## Viewing Changes

```bash
# Show changes between working directory and staging
git diff

# Show changes between staging and last commit
git diff --staged

# Show changes between two commits
git diff commit1..commit2
```

## Tagging

```bash
# List tags
git tag

# Create a lightweight tag
git tag v1.0.0

# Create an annotated tag
git tag -a v1.0.0 -m "Version 1.0.0"

# Push tags to remote
git push origin --tags
```

## Advanced Commands

```bash
# Interactive rebase
git rebase -i HEAD~3

# Cherry-pick a commit
git cherry-pick commit-hash

# Clean untracked files
git clean -f           # Remove files
git clean -fd          # Remove files and directories
git clean -n           # Dry run (show what would be removed)
```

## GitHub-Specific

```bash
# Create a pull request (using GitHub CLI)
git push origin feature/new-feature
gh pr create --base main --head feature/new-feature

# Clone with GitHub CLI
gh repo clone yourusername/mailmuse-ai
```

## Troubleshooting

```bash
# Check for issues
git fsck

# Recover lost commits
git reflog

# Fix conflicts during merge
# (After resolving conflicts in files)
git add resolved-file.js
git commit
```

## Best Practices

1. **Commit Often**: Make small, focused commits
2. **Write Good Messages**: Use clear, descriptive commit messages
3. **Pull Before Push**: Always pull changes before pushing
4. **Use Branches**: Create branches for new features or bug fixes
5. **Review Changes**: Always review your changes before committing

---

For more detailed information, visit the [official Git documentation](https://git-scm.com/doc).