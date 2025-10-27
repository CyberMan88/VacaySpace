#!/usr/bin/env node

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

// Get the directory path compatible with Node.js ESM
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Set production environment
process.env.NODE_ENV = 'production';

console.log('Starting production server with ESM compatibility...');

// Fix the path issue by creating a symbolic link or copying the dist/public to public
const distPublicPath = path.join(__dirname, 'dist', 'public');
const publicPath = path.join(__dirname, 'public');

try {
  // Check if dist/public exists
  if (fs.existsSync(distPublicPath)) {
    // Check if public already exists and handle it safely
    let needsLinking = true;
    if (fs.existsSync(publicPath)) {
      // Check if it's already a symlink to dist/public
      try {
        const linkTarget = fs.readlinkSync(publicPath);
        if (path.resolve(linkTarget) === path.resolve(distPublicPath)) {
          console.log('Symbolic link already exists and points to dist/public');
          needsLinking = false;
        } else {
          // Remove existing symlink that points elsewhere
          console.log('Removing existing symlink that points to wrong location...');
          fs.rmSync(publicPath, { force: true });
        }
      } catch (e) {
        // Not a symlink, it's a regular directory
        console.log('Removing existing public directory to create symlink...');
        fs.rmSync(publicPath, { recursive: true, force: true });
      }
    }
    
    // Create a symbolic link from public to dist/public if needed
    if (needsLinking) {
      try {
        fs.symlinkSync(distPublicPath, publicPath, 'dir');
        console.log('Created symbolic link from public to dist/public');
      } catch (symlinkError) {
        // If symlink fails, copy the directory
        console.log('Symlink failed, copying dist/public to public...');
        fs.cpSync(distPublicPath, publicPath, { recursive: true });
      }
    }
  } else {
    console.error('dist/public directory not found. Make sure to run the build script first.');
    process.exit(1);
  }

  // Import and run the server with compatibility wrapper
  await import('./dist/server.js');
  
} catch (error) {
  console.error('Failed to start production server:', error.message);
  process.exit(1);
}