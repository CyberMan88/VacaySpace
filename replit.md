# Vacation Management System

## Overview

This is a full-stack vacation management system built with React, Express, and TypeScript. The application allows users to browse and like vacation destinations, while administrators can manage vacation listings. It features a modern UI design inspired by travel platforms like Airbnb and Booking.com, with comprehensive authentication, role-based access control, and file upload capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **Styling**: Tailwind CSS with custom design system and Shadcn/ui component library
- **Theme System**: Custom light/dark mode implementation with CSS custom properties
- **Form Handling**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **File Uploads**: Multer middleware for handling image uploads with validation
- **API Design**: RESTful API with role-based authorization middleware
- **Error Handling**: Centralized error handling with proper HTTP status codes

### Database Architecture
- **Development**: SQLite for local development with promisified database operations
- **Production**: PostgreSQL with Drizzle ORM (configured but not fully implemented)
- **Schema**: User roles, vacations, countries, and likes with proper foreign key relationships
- **Migrations**: Drizzle Kit for database schema management

### Authentication & Authorization
- **JWT Tokens**: 24-hour expiration with automatic refresh capability
- **Role-Based Access**: Admin and User roles with different permissions
- **Middleware**: Custom authentication middleware for protecting routes
- **Password Security**: Bcrypt hashing with salt rounds for secure password storage

### File Management
- **Image Uploads**: Multer configuration for vacation images with size and type validation
- **Storage**: Local file system storage with unique filename generation
- **Validation**: Image type filtering (JPEG, PNG, GIF, WebP) and 5MB size limit
- **Serving**: Express static middleware for serving uploaded files

### Design System
- **Color Palette**: Custom HSL-based color system with semantic naming
- **Typography**: Inter and Poppins fonts from Google Fonts
- **Component Library**: Radix UI primitives with custom styling
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Accessibility**: ARIA labels and keyboard navigation support

## External Dependencies

### Core Technologies
- **@neondatabase/serverless**: PostgreSQL database connection for production
- **drizzle-orm**: Type-safe database ORM with PostgreSQL dialect
- **@tanstack/react-query**: Server state management and data fetching
- **wouter**: Lightweight React router
- **bcryptjs**: Password hashing and verification
- **jsonwebtoken**: JWT token generation and verification
- **multer**: File upload handling middleware

### UI & Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant handling for components
- **lucide-react**: Icon library for consistent iconography

### Development Tools
- **vite**: Fast build tool and development server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling for Replit environment