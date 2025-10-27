# 📝 Development vs Production Setup

## 🧪 Development Mode (Replit - для демонстрации)

### Current Setup
- **Database**: SQLite (`vacation_system.db`)
- **Servers**: Direct Python/Node.js processes
- **Purpose**: Quick testing and demonstration

### Running in Development
```bash
./start-all-servers.sh
```

**Ports:**
- Node.js: 5000
- Flask: 5001
- Django: 5002

---

## 🚀 Production Mode (Docker - для получения 100 баллов)

### Full Docker Setup
- **Database**: MySQL 8.0 (as required in assignment)
- **Servers**: Dockerized containers
- **Purpose**: Production-ready deployment

### Running in Production
```bash
docker-compose up --build
```

**Why Docker + MySQL?**
✅ Requirement from assignment (Part III)
✅ Demonstrates enterprise deployment
✅ Isolated containers for each service
✅ Easy to deploy to AWS/cloud

---

## 🔄 Key Differences

| Feature | Development (Replit) | Production (Docker) |
|---------|---------------------|---------------------|
| Database | SQLite | MySQL 8.0 |
| Deployment | Native processes | Docker containers |
| Purpose | Demo & testing | Full marks (100 points) |
| Setup Time | Instant | ~5 minutes |
| Portability | Replit-specific | Runs anywhere |

---

## 📋 Assignment Requirements (Part III)

From the PDF:
- ✅ **Django REST API** - Implemented
- ✅ **MySQL Database** - Configured in Docker
- ✅ **Docker** - All Dockerfiles created
- ✅ **Docker Compose** - Full orchestration
- ✅ **Cloud Ready** - Can deploy to AWS

---

## 🎯 For Demonstration

### To Teacher (Replit):
1. Open Replit project
2. All THREE servers running
3. Test with Postman collections
4. Show live URLs

### For Deployment (Docker):
1. Clone from GitHub
2. Run `docker-compose up`
3. Access on same ports
4. MySQL data persists

---

## 🔧 Technical Notes

### Why SQLite in Dev?
- Faster for testing
- No setup required
- Data already seeded

### Why MySQL in Docker?
- Assignment requirement
- Industry standard
- Production-ready

### Migration Path
Data can be exported from SQLite and imported to MySQL when deploying to Docker.

---

**Both setups work perfectly - choose based on your need! 🚀**
