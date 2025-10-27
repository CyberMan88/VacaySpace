#!/usr/bin/env tsx

import { createGitHubRepo, getGitHubUser } from './server/github-upload';
import { execSync } from 'child_process';

async function main() {
  try {
    console.log('\n🚀 Загрузка VacaySpace на GitHub...\n');
    
    // Get GitHub user info
    console.log('📋 Получение информации о пользователе GitHub...');
    const user = await getGitHubUser();
    console.log(`✅ Вход выполнен как: ${user.login}`);
    
    // Create repository
    console.log('\n📦 Создание репозитория на GitHub...');
    const result = await createGitHubRepo(
      'VacaySpace',
      'Full-stack vacation management system with Node.js/Express/TypeScript and Python/Flask backends. Features JWT auth, role-based access, Hebrew text validation, and image uploads. Built for educational demonstration.',
      false // Public repository
    );
    
    if (!result.success) {
      if (result.error?.includes('already exists')) {
        console.log('⚠️  Репозиторий VacaySpace уже существует на вашем GitHub');
        console.log(`📍 URL: https://github.com/${user.login}/VacaySpace`);
        
        // Try to add remote and push
        try {
          execSync(`git remote add origin https://github.com/${user.login}/VacaySpace.git`, { stdio: 'ignore' });
        } catch {
          console.log('ℹ️  Remote origin уже добавлен');
        }
      } else {
        throw new Error(result.error);
      }
    } else {
      console.log(`✅ Репозиторий создан: ${result.repoUrl}`);
      
      // Add remote
      console.log('\n🔗 Добавление remote origin...');
      try {
        execSync(`git remote add origin ${result.cloneUrl}`, { stdio: 'pipe' });
        console.log('✅ Remote добавлен');
      } catch (error: any) {
        if (error.message.includes('already exists')) {
          console.log('ℹ️  Remote origin уже существует');
        } else {
          throw error;
        }
      }
    }
    
    // Push to GitHub
    console.log('\n📤 Загрузка кода на GitHub...');
    console.log('⏳ Это может занять некоторое время...\n');
    
    try {
      // Stage all files
      execSync('git add .', { stdio: 'inherit' });
      
      // Commit
      execSync('git commit -m "Initial commit: VacaySpace dual-backend implementation (Node.js + Flask)"', { stdio: 'inherit' });
      
      // Push
      execSync('git push -u origin main || git push -u origin master', { stdio: 'inherit' });
      
      console.log('\n✅ Код успешно загружен на GitHub!');
      console.log(`\n🌐 Ваш репозиторий: https://github.com/${user.login}/VacaySpace`);
      console.log('\n📋 В репозитории:');
      console.log('   • Node.js/Express/TypeScript backend (порт 5000)');
      console.log('   • Python/Flask backend с поддержкой иврита (порт 5001)');
      console.log('   • React frontend с Tailwind CSS');
      console.log('   • Postman коллекции на русском и иврите');
      console.log('   • Полная документация\n');
      
    } catch (error: any) {
      console.error('\n❌ Ошибка при загрузке:', error.message);
      console.log('\n💡 Попробуйте загрузить вручную:');
      console.log('   1. Откройте Git панель в Replit (слева)');
      console.log('   2. Сделайте Stage All → Commit');
      console.log(`   3. Push в репозиторий: https://github.com/${user.login}/VacaySpace`);
    }
    
  } catch (error: any) {
    console.error('\n❌ Ошибка:', error.message);
    process.exit(1);
  }
}

main();
