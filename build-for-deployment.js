#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('Building for deployment with ESM compatibility fixes...');

try {
  // Step 1: Build the frontend
  console.log('Building frontend...');
  execSync('vite build', { stdio: 'inherit' });

  // Step 2: Build the backend with import.meta.dirname replacement
  console.log('Building backend with ESM compatibility...');
  execSync(`esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist --define:import.meta.dirname='__dirname'`, { stdio: 'inherit' });
  
  // Step 2.5: Add compatibility fix to the bundled server
  console.log('Adding ESM compatibility to bundled server...');
  const bundledServerPath = path.join(__dirname, 'dist', 'index.js');
  let serverContent = fs.readFileSync(bundledServerPath, 'utf-8');
  
  // Add the ESM compatibility fix at the beginning
  const esmFix = `import { fileURLToPath } from 'url';
const __dirname = new URL('.', import.meta.url).pathname;
`;
  
  // Insert the fix after the first import
  const firstImportMatch = serverContent.match(/^(.*?import[^;]+;)/s);
  if (firstImportMatch) {
    serverContent = firstImportMatch[1] + '\n' + esmFix + '\n' + serverContent.slice(firstImportMatch[1].length);
    fs.writeFileSync(bundledServerPath, serverContent);
  }

  // Step 3: Create a compatibility wrapper for the built server
  const serverWrapperContent = `
import { fileURLToPath } from 'url';
import path from 'path';

// Replace import.meta.dirname in the bundled code for Node.js ESM compatibility
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Monkey patch for backwards compatibility
if (!import.meta.dirname) {
  import.meta.dirname = __dirname;
}

// Import and run the actual server
import('./index.js');
`;

  fs.writeFileSync(path.join(__dirname, 'dist', 'server.js'), serverWrapperContent);

  console.log('Build completed successfully with ESM compatibility fixes!');
  console.log('To start the production server, run: NODE_ENV=production node dist/server.js');

} catch (error) {
  console.error('Build failed:', error.message);
  process.exit(1);
}