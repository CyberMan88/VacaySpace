#!/usr/bin/env tsx

import { createGitHubRepo, getGitHubUser } from './server/github-upload';

async function main() {
  try {
    console.log('\n🚀 Создание репозитория VacaySpace на GitHub...\n');
    
    // Get GitHub user info
    console.log('📋 Получение информации о пользователе...');
    const user = await getGitHubUser();
    console.log(`✅ GitHub пользователь: ${user.login}`);
    console.log(`📧 Email: ${user.email || 'не указан'}\n`);
    
    // Create repository
    console.log('📦 Создание репозитория...');
    const result = await createGitHubRepo(
      'VacaySpace',
      'Full-stack vacation management system with Node.js/Express/TypeScript and Python/Flask backends. Features JWT auth, role-based access, Hebrew text validation, and image uploads.',
      false // Public repository - можете изменить на true для приватного
    );
    
    if (!result.success) {
      if (result.error?.includes('already exists')) {
        console.log('\n⚠️  Репозиторий "VacaySpace" уже существует на вашем GitHub аккаунте\n');
        console.log(`🌐 URL: https://github.com/${user.login}/VacaySpace\n`);
        console.log('💡 Вы можете:');
        console.log('   • Удалить существующий репозиторий на GitHub и запустить скрипт снова');
        console.log('   • Или использовать существующий репозиторий для загрузки кода');
      } else {
        throw new Error(result.error);
      }
    } else {
      console.log(`\n✅ Репозиторий успешно создан!\n`);
      console.log(`🌐 URL: ${result.repoUrl}`);
      console.log(`📋 Clone URL: ${result.cloneUrl}\n`);
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('\n📤 Следующий шаг - загрузить код на GitHub:\n');
      console.log('Вариант 1: Использовать Git панель в Replit (рекомендуется)');
      console.log('   1. Откройте Git панель слева в Replit');
      console.log('   2. Нажмите "Initialize Git repository" (если нужно)');
      console.log('   3. Stage all files (добавьте все файлы)');
      console.log('   4. Введите commit message и сделайте Commit');
      console.log('   5. Добавьте remote:');
      console.log(`      git remote add origin ${result.cloneUrl}`);
      console.log('   6. Push в репозиторий\n');
      
      console.log('Вариант 2: Через командную строку (для опытных пользователей)');
      console.log('   В Shell терминале выполните:');
      console.log('   $ git add .');
      console.log('   $ git commit -m "Initial commit: VacaySpace project"');
      console.log(`   $ git remote add origin ${result.cloneUrl}`);
      console.log('   $ git push -u origin main\n');
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    }
    
    console.log(`\n📋 Ваш репозиторий будет содержать:`);
    console.log('   ✅ Node.js/Express/TypeScript backend (порт 5000)');
    console.log('   ✅ Python/Flask backend с Hebrew validation (порт 5001)');
    console.log('   ✅ React frontend с Tailwind CSS');
    console.log('   ✅ SQLite базы данных (обе версии)');
    console.log('   ✅ Postman коллекции (русская и ивритская)');
    console.log('   ✅ Документация на русском и иврите\n');
    
  } catch (error: any) {
    console.error('\n❌ Ошибка:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

main();
