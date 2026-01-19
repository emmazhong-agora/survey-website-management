# Agora Survey Management System

A comprehensive survey management platform built for the Agora Technical Support Team. Create surveys, collect responses, and manage feedback efficiently.

## Features

- **Admin Authentication**: Secure login system with JWT-based sessions
- **Survey Builder**: Intuitive interface to create surveys with multiple question types
- **Question Types**: Text, Multiple Choice, Rating (1-5), Yes/No
- **Shareable Links**: Generate unique URLs for each survey
- **Response Collection**: Store responses in AWS RDS PostgreSQL database
- **Response Management**: View and analyze all survey responses
- **Admin Dashboard**: Centralized management of all surveys

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **UI**: React 19.2, Tailwind CSS v4, shadcn/ui
- **Database**: AWS RDS PostgreSQL
- **Authentication**: JWT with bcrypt password hashing
- **Deployment**: Vercel

## Getting Started

### 1. Environment Setup

You need two environment variables:

```env
DATABASE_URL=postgresql://username:password@your-rds-endpoint:5432/database
AUTH_SECRET=your-secure-random-secret
```

### 2. Database Setup

Follow the [DATABASE_SETUP.md](./DATABASE_SETUP.md) guide to:
- Create your AWS RDS instance
- Configure connection string
- Run migrations

### 3. Run Migrations

```bash
npm run db:migrate
```

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000/login` to access the admin panel.

### 5. Default Login

- **Username**: `admin`
- **Password**: `admin123`

**Important**: Change this password after first login!

## Usage Guide

### Creating a Survey

1. Log in to the admin panel
2. Click "Create Survey"
3. Enter survey title and description
4. Add questions with your preferred types
5. Mark questions as required if needed
6. Click "Create Survey"

### Sharing a Survey

1. Go to Survey Management
2. Click "Copy Link" on any survey
3. Share the link via email or other channels
4. Recipients can fill out the survey without login

### Viewing Responses

1. Go to Survey Management
2. Click "View Responses" on any survey
3. Expand each response to see detailed answers
4. Export or analyze data as needed

## Project Structure

```
├── app/
│   ├── admin/              # Protected admin pages
│   │   └── surveys/        # Survey management
│   ├── api/                # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── surveys/        # Survey CRUD operations
│   │   └── survey-responses/ # Response collection
│   ├── login/              # Login page
│   └── survey/[id]/        # Public survey pages
├── components/             # React components
│   ├── ui/                 # shadcn/ui components
│   ├── login-form.tsx      # Authentication form
│   ├── survey-builder.tsx  # Survey creation interface
│   ├── survey-form.tsx     # Public survey form
│   ├── survey-list.tsx     # Survey management list
│   └── responses-list.tsx  # Response viewer
├── lib/
│   ├── auth.ts             # Authentication utilities
│   └── db.ts               # Database connection
└── scripts/                # Database migrations
    ├── 001_create_tables.sql
    └── 002_seed_admin_user.sql
```

## Security Features

- Password hashing with bcrypt
- JWT-based session management
- HTTP-only cookies
- Protected admin routes
- Parameterized SQL queries
- IP address logging for responses

## Database Schema

- **admin_users**: Admin account management
- **surveys**: Survey metadata and settings
- **survey_questions**: Question definitions with types
- **survey_responses**: Response metadata
- **survey_answers**: Individual question answers

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Post-Deployment

1. Run migrations: `npm run db:migrate`
2. Access your app at the Vercel URL
3. Log in and change default password

## Support

For issues or questions, contact the Agora Technical Support Team.
