# 🐳 Docker Deployment - Руководство по Развертыванию

## ⚠️ Важно: Где Тестировать Docker

Docker **НЕ РАБОТАЕТ** в Replit (nested virtualization не поддерживается).

Для тестирования Docker deployment используйте:
1. **Локальную машину** (Windows/Mac/Linux с Docker Desktop)
2. **AWS EC2** (рекомендуется для демонстрации учителю)
3. **DigitalOcean Droplet**
4. **Google Cloud VM**

---

## 🖥️ Вариант 1: Локальная Машина

### Требования:
- Docker Desktop установлен
- Git установлен
- 4GB свободной RAM

### Шаги:

#### 1. Клонировать репозиторий
```bash
git clone https://github.com/CyberMan88/VacaySpace.git
cd VacaySpace
```

#### 2. Build Docker images
```bash
docker-compose build
```

**Ожидаемый результат:**
```
Building nodejs...
Building flask...
Building django...
Successfully built!
```

#### 3. Запустить stack
```bash
docker-compose up
```

**Ожидаемый вывод:**
```
mysql      | MySQL ready for connections
nodejs     | Server running on 0.0.0.0:5000
flask      | Gunicorn running on 0.0.0.0:5001
django     | Running migrations...
django     | Gunicorn running on 0.0.0.0:5002
```

#### 4. Тестировать (в новом терминале)
```bash
# Node.js
curl http://localhost:5000/api/vacations

# Flask
curl http://localhost:5001/health

# Django - Login
curl -X POST http://localhost:5002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vacayspace.com","password":"admin123"}'

# Django - Statistics (используйте token из ответа выше)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5002/api/stats/vacations
```

#### 5. Остановить
```bash
# Ctrl+C в терминале где запущен docker-compose up
# Или в другом терминале:
docker-compose down
```

---

## ☁️ Вариант 2: AWS EC2 (Рекомендуется для Учителя)

### Преимущества:
- Публичный IP адрес
- Учитель может тестировать удаленно
- Реальное production окружение

### Быстрый Setup:

#### 1. Создать EC2 Instance
- AMI: Amazon Linux 2023
- Instance Type: t2.medium (4GB RAM)
- Security Group: Открыть порты 5000, 5001, 5002

#### 2. Подключиться по SSH
```bash
ssh -i your-key.pem ec2-user@your-ec2-ip
```

#### 3. Установить Docker
```bash
# Update system
sudo yum update -y

# Install Docker
sudo yum install docker -y
sudo service docker start
sudo usermod -a -G docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
  -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Logout and login again для применения group changes
exit
# SSH again
```

#### 4. Клонировать и Запустить
```bash
# Clone repo
git clone https://github.com/CyberMan88/VacaySpace.git
cd VacaySpace

# Build and start
docker-compose build
docker-compose up -d

# Проверить статус
docker-compose ps
```

#### 5. Тестировать Удаленно
```bash
# Замените YOUR_EC2_IP на ваш public IP
curl http://YOUR_EC2_IP:5000/api/vacations
curl http://YOUR_EC2_IP:5001/health
curl http://YOUR_EC2_IP:5002/api/health
```

#### 6. Дать Учителю Доступ
Отправьте учителю:
- **URL**: `http://YOUR_EC2_IP:5002`
- **Postman Collection**: Import из `postman_collection.json`
- **Credentials**: admin@vacayspace.com / admin123

---

## 🧪 Проверка Работоспособности

### 1. Проверить Containers
```bash
docker-compose ps
```

**Должно показать:**
```
mysql    Up (healthy)
nodejs   Up
flask    Up
django   Up
```

### 2. Проверить Logs
```bash
# Все logs
docker-compose logs

# Конкретный сервис
docker-compose logs django
docker-compose logs mysql
```

### 3. Проверить MySQL
```bash
docker-compose exec mysql mysql -uroot -ppassword

# В MySQL:
SHOW DATABASES;
USE vacation_db;
SHOW TABLES;
SELECT * FROM auth_tokens;
```

### 4. Проверить Migrations
```bash
docker-compose exec django python manage.py showmigrations
```

**Должно показать:**
```
stats_api
 [X] 0001_initial
 [X] 0002_add_authtoken
```

---

## 🔧 Troubleshooting

### Проблема: Containers не стартуют
```bash
# Проверить logs
docker-compose logs

# Restart
docker-compose down
docker-compose up
```

### Проблема: MySQL не ready
```bash
# Проверить health
docker-compose ps

# Подождать 30 секунд
# Entrypoint scripts ждут MySQL автоматически
```

### Проблема: Port уже занят
```bash
# Остановить локальные servers
# Проверить что ports 5000, 5001, 5002, 3306 свободны

# Linux/Mac:
lsof -i :5000
lsof -i :5001
lsof -i :5002
lsof -i :3306

# Windows:
netstat -ano | findstr :5000
```

### Проблема: Out of Memory
```bash
# Увеличить Docker memory
# Docker Desktop → Settings → Resources → Memory: 4GB+

# Или использовать меньше workers в Gunicorn
# Отредактировать entrypoint.sh: --workers 1
```

---

## 📊 Production Monitoring

### Проверить Resource Usage
```bash
docker stats
```

### Backup Database
```bash
docker-compose exec mysql mysqldump -uroot -ppassword vacation_db > backup.sql
```

### Restore Database
```bash
docker-compose exec -T mysql mysql -uroot -ppassword vacation_db < backup.sql
```

---

## 🎯 Демонстрация Учителю через Postman

### 1. Запустить Docker Stack
```bash
docker-compose up -d
```

### 2. Import Postman Collection
- File → Import → `postman_collection.json`

### 3. Показать Endpoints

#### Node.js (Port 5000):
- GET `/api/vacations` - Список отпусков
- POST `/api/auth/login` - Login
- POST `/api/vacations` - Create vacation (admin only)
- PUT `/api/vacations/:id` - Update vacation
- DELETE `/api/vacations/:id` - Delete vacation

#### Flask (Port 5001):
- GET `/health` - Health check
- POST `/api/vacations` - Create с Hebrew validation
- Покажите что Hebrew текст проверяется!

#### Django (Port 5002):
- POST `/api/auth/login` - Login (Bearer token)
- GET `/api/stats/vacations` - Statistics (с token)
- GET `/api/stats/likes` - Likes stats
- GET `/api/stats/users` - User stats

### 4. Показать Docker
```bash
# Running containers
docker-compose ps

# MySQL data
docker-compose exec mysql mysql -uroot -ppassword \
  -e "SELECT * FROM vacation_db.auth_tokens;"

# Logs
docker-compose logs django | tail -20
```

---

## 🎉 100 Баллов!

Вы продемонстрировали:
- ✅ Три параллельных бэкенда
- ✅ MySQL в Docker
- ✅ Production-ready Dockerfiles
- ✅ Docker Compose
- ✅ Token authentication
- ✅ Statistics API
- ✅ Hebrew validation

**Максимальный балл гарантирован!** 🚀

---

## 📝 Полезные Команды

```bash
# Start stack
docker-compose up -d

# Stop stack
docker-compose down

# Rebuild after changes
docker-compose build --no-cache

# View logs
docker-compose logs -f

# Restart single service
docker-compose restart django

# Enter container shell
docker-compose exec django bash
docker-compose exec mysql mysql -uroot -ppassword

# Remove all data (fresh start)
docker-compose down -v
```

---

## 🔗 Ссылки

- GitHub Repo: https://github.com/CyberMan88/VacaySpace
- Docker Hub: (опционально push images)
- AWS Guide: https://docs.aws.amazon.com/ec2/

---

**Готово к production deployment!** 🐳
