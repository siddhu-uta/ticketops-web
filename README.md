# TicketOps Web - React Frontend

Enterprise-grade React frontend for the TicketOps ticketing system with full DevOps automation.

## 🎯 Tech Stack

- **React 18** + **TypeScript**
- **Vite** - Lightning-fast build tool
- **shadcn/ui** - Beautiful, accessible UI components
- **Tailwind CSS** - Utility-first CSS
- **TanStack Query** - Data fetching & caching
- **React Hook Form** - Forms with validation
- **Zod** - Runtime type validation

## 🏗️ Architecture

```
src/
├── components/       # Reusable UI components
│   └── ui/          # shadcn/ui components
├── pages/           # Page components
├── services/        # API services
│   ├── config.service.ts    # Runtime config loader
│   ├── ticket.service.ts    # Ticket API
│   ├── health.service.ts    # Health checks
│   └── api.ts              # Base API client
├── types/           # TypeScript types
│   ├── ticket.ts   # Ticket models
│   └── config.ts   # Config models
├── hooks/          # Custom React hooks
└── lib/            # Utilities
```

## ✨ Features

### Ticket Management
- ✅ List tickets with pagination & filtering
- ✅ Create new tickets with validation
- ✅ View ticket details
- ✅ Update ticket status
- ✅ Add/view comments
- ✅ Search functionality (debounced)
- ✅ Real-time status updates

### DevOps Features
- ✅ **Runtime Configuration** - No rebuild needed for different environments
- ✅ **Multi-stage Docker build** - Optimized production images
- ✅ **Nginx with SPA routing** - Proper fallback handling
- ✅ **Health checks** - Frontend + backend monitoring
- ✅ **Environment-agnostic** - Same image for dev/qa/staging/prod
- ✅ **Security headers** - CSP, X-Frame-Options, etc.
- ✅ **Non-root container** - Security best practices

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Create local config
cp public/config/config.template.json public/config/config.json

# Edit public/config/config.json with your backend URL
{
  "API_BASE_URL": "http://localhost:8080",
  "API_KEY": "your-local-api-key",
  "FRONTEND_VERSION": "1.0.0",
  "ENVIRONMENT": "local"
}

# Start development server
npm run dev

# Open browser
open http://localhost:5173
```

### Production Build

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview
```

## 🐳 Docker Deployment

### Build Docker Image

```bash
docker build -t ticketops-web:latest .
```

### Run Container

```bash
docker run -p 8080:80 \
  -e API_BASE_URL=https://api.ticketops.com \
  -e API_KEY=your-production-key \
  -e FRONTEND_VERSION=1.0.0 \
  -e ENVIRONMENT=production \
  ticketops-web:latest
```

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `API_BASE_URL` | Backend API base URL | ✅ Yes | `http://localhost:8080` |
| `API_KEY` | API key for X-API-KEY header | ❌ No | `""` |
| `FRONTEND_VERSION` | Version displayed in UI | ❌ No | `1.0.0` |
| `ENVIRONMENT` | Environment name (dev/qa/staging/prod) | ❌ No | `dev` |

## 📦 API Integration

Backend API endpoints:
```
GET    /api/tickets
POST   /api/tickets
GET    /api/tickets/{id}
PUT    /api/tickets/{id}
PATCH  /api/tickets/{id}/status
GET    /api/tickets/{id}/comments
POST   /api/tickets/{id}/comments
GET    /api/version
GET    /actuator/health
```

## 🏥 Health Checks

```bash
# Frontend health
curl http://localhost:8080/health

# Backend health
curl http://localhost:8080/api/actuator/health
```

## 🔒 Security

- Content Security Policy headers
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Non-root container user
- API key never exposed in logs

## 📊 Project Structure

```
ticketops-web/
├── public/config/          # Runtime configuration
├── src/
│   ├── components/         # React components
│   ├── pages/             # Page components
│   ├── services/          # API services
│   ├── types/             # TypeScript types
│   └── hooks/             # Custom hooks
├── Dockerfile             # Multi-stage build
├── nginx.conf             # Nginx config
└── docker-entrypoint.sh   # Runtime config injection
```

---

**Part of the TicketOps DevOps Portfolio Project** 🚀
