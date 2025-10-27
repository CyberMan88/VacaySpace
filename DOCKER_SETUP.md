# 🐳 Docker Setup for VacaySpace

## Overview

VacaySpace runs with **4 containers** using Docker Compose:
- **MySQL 8.0** - Database (port 3306)
- **Node.js** - Frontend + Main API (port 5000)
- **Flask** - Python API with Hebrew validation (port 5001)
- **Django** - Stats API for Admin (port 5002)

---

## 🚀 Quick Start

### 1. Build and Run All Containers

```bash
docker-compose up --build
```

### 2. Access the Applications

- **Frontend**: http://localhost:5000
- **Flask API**: http://localhost:5001
- **Django Stats API**: http://localhost:5002

### 3. Stop All Containers

```bash
docker-compose down
```

---

## 📋 Individual Dockerfiles

### Node.js Dockerfile (`Dockerfile.nodejs`)
- Base: `node:20-alpine`
- Port: 5000
- Runs: `npm run dev`

### Flask Dockerfile (`Dockerfile.flask`)
- Base: `python:3.11-slim`
- Port: 5001
- Runs: `python app.py`

### Django Dockerfile (`Dockerfile.django`)
- Base: `python:3.11-slim`
- Port: 5002
- Runs migrations then `python manage.py runserver`

---

## 🗄️ MySQL Database

The MySQL container is configured with:
- **Database**: `vacation_system`
- **User**: `vacayspace_user`
- **Password**: `vacayspace_pass`
- **Root Password**: `vacayspace_root_pass`

All application containers wait for MySQL to be healthy before starting.

---

## 📦 Environment Variables

Docker Compose automatically configures these environment variables:

```env
DB_ENGINE=django.db.backends.mysql
DB_NAME=vacation_system
DB_USER=vacayspace_user
DB_PASSWORD=vacayspace_pass
DB_HOST=mysql
DB_PORT=3306
```

---

## 🔧 Commands

### Build specific service
```bash
docker-compose build nodejs
docker-compose build flask
docker-compose build django
```

### Run specific service
```bash
docker-compose up nodejs
docker-compose up flask
docker-compose up django
```

### View logs
```bash
docker-compose logs -f
docker-compose logs -f django
```

### Access container shell
```bash
docker-compose exec nodejs sh
docker-compose exec django bash
```

---

## 🧪 Testing

After starting containers:

```bash
# Test Node.js
curl http://localhost:5000/api/vacations

# Test Flask
curl http://localhost:5001/health

# Test Django
curl http://localhost:5002/api/health
```

---

## 🌍 Cloud Deployment (AWS)

### 1. Push images to Docker Hub

```bash
# Login to Docker Hub
docker login

# Tag images
docker tag vacayspace_nodejs:latest your-username/vacayspace-nodejs:latest
docker tag vacayspace_flask:latest your-username/vacayspace-flask:latest
docker tag vacayspace_django:latest your-username/vacayspace-django:latest

# Push images
docker push your-username/vacayspace-nodejs:latest
docker push your-username/vacayspace-flask:latest
docker push your-username/vacayspace-django:latest
```

### 2. Deploy on AWS EC2

```bash
# SSH into EC2 instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Install Docker and Docker Compose
sudo yum update -y
sudo yum install docker -y
sudo service docker start
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Clone repository or copy docker-compose.yml
git clone https://github.com/CyberMan88/VacaySpace.git
cd VacaySpace

# Start containers
docker-compose up -d
```

---

## 📝 Notes

- MySQL data persists in Docker volume `mysql_data`
- First startup will run Django migrations automatically
- Upload directory is mounted from host to preserve images
- Health checks ensure MySQL is ready before starting apps

---

## 🛠️ Troubleshooting

**Containers won't start:**
```bash
docker-compose down -v
docker-compose up --build
```

**Database connection errors:**
```bash
docker-compose logs mysql
# Wait for "ready for connections" message
```

**Port conflicts:**
```bash
# Check what's using ports
lsof -i :5000
lsof -i :5001
lsof -i :5002
```

---

**Built with Docker for easy deployment anywhere! 🚀**
