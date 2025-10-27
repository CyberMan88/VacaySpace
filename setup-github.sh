#!/bin/bash

# VacaySpace GitHub Setup Script
# This script will reconnect your GitHub and push the project

echo "🔧 Setting up GitHub for VacaySpace..."

# Step 1: Update git remote to VacaySpace repository
echo "📍 Updating git remote..."
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/CyberMan88/VacaySpace.git

# Step 2: Verify remote
echo "✅ Git remote updated:"
git remote -v

# Step 3: Stage all files
echo "📦 Staging all files..."
git add .

# Step 4: Create commit
echo "💾 Creating commit..."
git commit -m "Production-ready with Docker

- 3 backend implementations (Node.js, Flask, Django)
- MySQL Docker configuration with docker-compose
- Token-based authentication with database storage
- Complete Russian documentation
- UI screenshots and testing
- Production servers (Gunicorn)
- Multi-stage Docker builds
- Database migrations
" || echo "Nothing to commit or commit already exists"

# Step 5: Push to GitHub
echo "🚀 Pushing to GitHub..."
git push -u origin main 2>&1 || git push -u origin master 2>&1 || {
    echo "❌ Push failed. You may need to:"
    echo "1. Create repository 'VacaySpace' on GitHub first"
    echo "2. Or authenticate with GitHub"
    echo ""
    echo "To create repo, go to: https://github.com/new"
    echo "Repository name: VacaySpace"
    echo "Then run this script again"
}

echo ""
echo "✅ Done! Your project should be at:"
echo "   https://github.com/CyberMan88/VacaySpace"
