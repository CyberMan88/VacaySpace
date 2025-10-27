#!/bin/bash

# VacaySpace GitHub Upload Script
# This creates a fresh git repository and uploads it to GitHub

set -e  # Exit on error

echo "🚀 VacaySpace GitHub Upload Script"
echo "=================================="
echo ""

# Step 1: Create Fresh Directory
echo "📁 Step 1: Creating fresh directory..."
cd /home/runner
rm -rf VacaySpace-Fresh 2>/dev/null || true
mkdir VacaySpace-Fresh
cd VacaySpace-Fresh
echo "✅ Fresh directory created"
echo ""

# Step 2: Copy Source Code (Exclude Large Files)
echo "📋 Step 2: Copying source code (excluding large files)..."
cd /home/runner/workspace

# Copy all files except large ones
find . -type f \
  ! -name "*.zip" \
  ! -name "*.tar.gz" \
  ! -name "*.db" \
  ! -name "*.sqlite" \
  ! -name "zi*" \
  ! -path "*/node_modules/*" \
  ! -path "*/__pycache__/*" \
  ! -path "*/.git/*" \
  ! -path "*/dist/*" \
  ! -path "*/.cache/*" \
  -exec sh -c 'mkdir -p "/home/runner/VacaySpace-Fresh/$(dirname "{}")" && cp "{}" "/home/runner/VacaySpace-Fresh/{}"' \;

cd /home/runner/VacaySpace-Fresh
echo "✅ Source code copied"
echo ""

# Step 3: Initialize Fresh Git Repo
echo "🔧 Step 3: Initializing git repository..."
git init
git add .
git commit -m "Initial commit: VacaySpace with Node.js, Flask, and Django backends"
echo "✅ Git repository initialized"
echo ""

# Step 4: Verify Repository Size
echo "📊 Step 4: Verifying repository size..."
echo "Directory size:"
du -sh .
echo ""
echo "Git repository size:"
git count-objects -vH
echo ""

# Check for large files
LARGE_FILES=$(find . -type f -size +10M 2>/dev/null | wc -l)
if [ "$LARGE_FILES" -gt 0 ]; then
    echo "⚠️  WARNING: Found $LARGE_FILES file(s) larger than 10MB:"
    find . -type f -size +10M -exec ls -lh {} \;
    echo ""
    echo "GitHub may reject files over 100MB!"
    read -p "Continue anyway? (y/n): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Upload cancelled"
        exit 1
    fi
fi
echo "✅ Size verification complete"
echo ""

# Step 5: Connect to GitHub
echo "🔗 Step 5: Connecting to GitHub..."
git remote add origin https://github.com/CyberMan88/VacaySpace.git
git branch -M main
echo "✅ Connected to GitHub repository"
echo ""

# Step 6: Force Push (Replace Old Repo)
echo "⚠️  Step 6: FORCE PUSH TO GITHUB"
echo "=================================="
echo "WARNING: This will REPLACE all content on GitHub!"
echo "The old repository will be permanently lost."
echo ""
read -p "Are you sure you want to continue? (y/n): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Upload cancelled"
    exit 1
fi

echo ""
echo "📤 Uploading to GitHub..."
git push -f origin main

echo ""
echo "✅ SUCCESS! Code uploaded to GitHub!"
echo "=================================="
echo ""
echo "🌐 Your repository: https://github.com/CyberMan88/VacaySpace"
echo ""
echo "📦 Uploaded content:"
echo "  ✅ Node.js/Express backend (port 5000)"
echo "  ✅ Flask backend (port 5001)"
echo "  ✅ Django backend (port 5002)"
echo "  ✅ React frontend"
echo "  ✅ Docker configurations"
echo "  ✅ Full documentation"
echo "  ✅ UI screenshots"
echo ""
echo "🎉 Ready for teacher demonstration!"
