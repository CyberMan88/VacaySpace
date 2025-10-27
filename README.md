# 🏖️ VacaySpace - Vacation Management System

**Production-ready with Docker**

Full-stack vacation management system with **THREE parallel backend implementations**, built for maximum flexibility and deployment options.

---

## 🎯 Project Overview

VacaySpace is a comprehensive vacation booking platform featuring:
- **Three Backend Options**: Node.js, Flask, and Django
- **Modern React Frontend**: TypeScript + Tailwind CSS
- **Docker Deployment**: Production-ready containers with MySQL
- **Role-Based Access**: Admin and User roles with JWT authentication
- **Image Uploads**: Vacation destination photos
- **Statistics API**: Analytics and reporting (Django)

---

## 🚀 Technologies

### Backend (Choose One or Run All Three)
- **Node.js** (Port 5000) - Express + SQLite/MySQL + JWT auth
- **Flask** (Port 5001) - Python + Gunicorn + Hebrew validation
- **Django** (Port 5002) - REST API + Token auth + Statistics

### Frontend
- React 18 + TypeScript
- Tailwind CSS + Shadcn/ui
- TanStack React Query
- Wouter (routing)

### Database
- **Development**: SQLite
- **Production**: MySQL 8.0 (Docker)

### Deployment
- Docker + Docker Compose
- Multi-stage builds
- Production servers (Gunicorn)

---

## 📦 Quick Start

### Option 1: Docker (Recommended for Production)

```bash
# Clone repository
git clone https://github.com/CyberMan88/VacaySpace.git
cd VacaySpace

# Build and start all services
docker-compose up

# Access services
# Node.js:  http://localhost:5000
# Flask:    http://localhost:5001
# Django:   http://localhost:5002
```

### Option 2: Development Mode (Node.js Only)

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Access at http://localhost:5000
```

---

## 🔐 Test Credentials

```
Admin User:
  Email:    admin@vacayspace.com
  Password: admin123

Regular User:
  Email:    user@vacayspace.com
  Password: user123
```

---

## 🎨 Features

### For All Users
- ✅ Browse vacation destinations
- ✅ View detailed vacation information
- ✅ Search and filter vacations
- ✅ Like/unlike destinations

### For Authenticated Users
- ✅ Personal vacation preferences
- ✅ Save favorite destinations
- ✅ Track liked vacations

### For Administrators
- ✅ Create new vacations
- ✅ Edit existing vacations
- ✅ Delete vacations
- ✅ Upload vacation images
- ✅ View statistics (Django API)

---

## 📊 Architecture

```
VacaySpace/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Page components
│   │   └── lib/            # Utilities
│
├── server/                  # Node.js backend
│   ├── index.ts            # Express server
│   ├── routes.ts           # API routes
│   └── storage.ts          # Data layer
│
├── flask-backend/           # Flask backend
│   ├── app.py              # Flask server
│   └── hebrew_validator.py # Hebrew text validation
│
├── django-backend/          # Django backend
│   ├── stats_api/          # Statistics API
│   └── manage.py           # Django management
│
├── docker-compose.yml       # Container orchestration
├── Dockerfile.nodejs        # Node.js image
├── Dockerfile.flask         # Flask image
└── Dockerfile.django        # Django image
```

---

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| **mysql** | 3306 | MySQL 8.0 database |
| **nodejs** | 5000 | Node.js + Express |
| **flask** | 5001 | Python Flask + Gunicorn |
| **django** | 5002 | Django REST API + Statistics |

---

## 🔧 API Endpoints

### Node.js (Port 5000)
```
GET    /api/vacations           # List all vacations
POST   /api/vacations           # Create vacation (admin)
PUT    /api/vacations/:id       # Update vacation (admin)
DELETE /api/vacations/:id       # Delete vacation (admin)
POST   /api/vacations/:id/like  # Toggle like
POST   /api/auth/login          # User login
POST   /api/auth/logout         # User logout
```

### Flask (Port 5001)
```
GET    /health                  # Health check
GET    /api/vacations           # List vacations
POST   /api/vacations           # Create with Hebrew validation
```

### Django (Port 5002)
```
POST   /api/auth/login          # Login (returns Bearer token)
POST   /api/auth/logout         # Logout
GET    /api/stats/vacations     # Vacation statistics (admin)
GET    /api/stats/likes         # Likes statistics (admin)
GET    /api/stats/users         # User statistics (admin)
```

---

## 📸 Screenshots

<table>
  <tr>
    <td><img src="01-homepage-guest.png" alt="Homepage - Guest View" width="300"/></td>
    <td><img src="02-login-form.png" alt="Login Form" width="300"/></td>
    <td><img src="03-homepage-admin.png" alt="Homepage - Admin View" width="300"/></td>
  </tr>
  <tr>
    <td align="center">Guest View</td>
    <td align="center">Login Form</td>
    <td align="center">Admin View</td>
  </tr>
  <tr>
    <td><img src="04-create-vacation-form.png" alt="Create Vacation Form" width="300"/></td>
    <td><img src="05-vacation-cards-grid.png" alt="Vacation Cards Grid" width="300"/></td>
    <td><img src="06-homepage-user.png" alt="Homepage - User View" width="300"/></td>
  </tr>
  <tr>
    <td align="center">Create Form</td>
    <td align="center">Cards Grid</td>
    <td align="center">User View</td>
  </tr>
</table>

---

## 🛠️ Development

### Prerequisites
- Node.js 20+
- Python 3.11+
- Docker & Docker Compose (for production)

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
npm start
```

---

## 🚢 Deployment

See detailed deployment guides:
- **Russian**: `DOCKER_DEPLOYMENT_GUIDE_RU.md`
- **Production Checklist**: `PRODUCTION_READY_RU.md`
- **Quick Start**: `QUICK_START.md`

### Deploy to AWS/Cloud
```bash
# SSH to your server
ssh user@your-server

# Install Docker
sudo yum install docker -y
sudo service docker start

# Clone and deploy
git clone https://github.com/CyberMan88/VacaySpace.git
cd VacaySpace
docker-compose up -d
```

---

## 🧪 Testing

Comprehensive E2E testing performed:
- ✅ Authentication (Login/Logout)
- ✅ Vacation browsing and filtering
- ✅ Like/Unlike functionality
- ✅ Admin CRUD operations
- ✅ Form validation
- ✅ Image uploads
- ✅ Role-based access control

---

## 📚 Documentation

- `PRODUCTION_READY_RU.md` - Production readiness checklist (Russian)
- `DOCKER_DEPLOYMENT_GUIDE_RU.md` - Docker deployment guide (Russian)
- `QUICK_START.md` - Quick start guide
- `GITHUB_UPLOAD_GUIDE_RU.md` - GitHub upload instructions (Russian)
- `replit.md` - Project architecture and preferences

---

## 🎓 Educational Project

This project was developed as part of a full-stack web development course, demonstrating:
- Multiple backend architectures
- Docker containerization
- Database design and migrations
- JWT authentication
- REST API design
- Modern React patterns
- Production deployment

---

## 📝 License

MIT

---

## 🤝 Contributing

This is an educational project. Feel free to fork and experiment!

---

## 🌟 Features Highlight

- **3 Backend Options**: Choose Node.js, Flask, or Django
- **Docker Ready**: One command deployment
- **Hebrew Support**: Flask backend validates Hebrew text
- **Statistics API**: Django provides analytics endpoints
- **Token Auth**: Database-backed JWT tokens
- **Production Ready**: Gunicorn, multi-stage builds, health checks

---

## 👨‍💻 Author

Created for educational demonstration by Ilia Feldman

---

**Built with ❤️ for learning and demonstration purposes**

🚀 **Ready for deployment!**
