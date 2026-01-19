# AWS RDS Database Setup Guide

This guide will help you set up your AWS RDS PostgreSQL database for the Agora Survey Management System.

## Prerequisites

- An AWS account
- AWS RDS PostgreSQL instance created
- Database connection details

## Step 1: Create RDS Instance

1. Go to AWS Console > RDS
2. Click "Create database"
3. Choose PostgreSQL engine
4. Select your preferred template (Production, Dev/Test, or Free tier)
5. Configure instance settings:
   - DB instance identifier: `agora-survey-db`
   - Master username: `postgres` (or your preferred username)
   - Master password: Create a secure password
6. Configure instance size based on your needs
7. Enable Public accessibility if connecting from outside AWS
8. Configure security group to allow connections from your IP

## Step 2: Get Connection String

After your RDS instance is created:

1. Go to RDS Console > Databases
2. Click on your database instance
3. Find the "Endpoint" under Connectivity & security
4. Construct your connection string:

```
postgresql://[username]:[password]@[endpoint]:[port]/[database_name]
```

Example:
```
postgresql://postgres:mypassword@agora-survey-db.abc123.us-east-1.rds.amazonaws.com:5432/postgres
```

## Step 3: Configure Environment Variables

Add the following environment variables to your project:

1. **DATABASE_URL**: Your RDS connection string
2. **AUTH_SECRET**: A random secret key for JWT authentication (generate with `openssl rand -base64 32`)

### In Vercel (Production):
1. Go to your project settings
2. Navigate to Environment Variables
3. Add both variables

### In v0 (Development):
1. Click the "Vars" section in the sidebar
2. Add both environment variables

## Step 4: Run Database Migrations

The database tables and initial data will be created automatically using the migration scripts.

### Option 1: Run via Script (Recommended)
Run the migration script after deploying:

```bash
npm run db:migrate
```

This will execute all SQL files in the `scripts/` folder in order:
- `001_create_tables.sql` - Creates all database tables
- `002_seed_admin_user.sql` - Creates default admin user

### Option 2: Manual Execution
Connect to your database using a PostgreSQL client and run each SQL file manually.

## Step 5: Verify Setup

1. Start your application
2. Navigate to `/login`
3. Use default credentials:
   - Username: `admin`
   - Password: `admin123`
4. **Important**: Change the default password after first login

## Database Schema

### Tables Created:

- **admin_users**: Stores admin user accounts
- **surveys**: Stores survey metadata
- **survey_questions**: Stores questions for each survey
- **survey_responses**: Stores response submissions
- **survey_answers**: Stores individual answers to questions

## Security Best Practices

1. **Change default admin password immediately**
2. Use strong passwords for database and admin accounts
3. Restrict database access to specific IP addresses in AWS Security Groups
4. Enable SSL/TLS for database connections in production
5. Regularly backup your database using AWS automated backups
6. Keep your DATABASE_URL and AUTH_SECRET secure and never commit them to version control

## Troubleshooting

### Connection Issues
- Verify security group allows inbound connections on port 5432
- Check VPC and subnet configurations
- Ensure public accessibility is enabled if connecting from outside AWS

### SSL Certificate Issues
If you see `self-signed certificate in certificate chain`:

- Quick workaround (encrypted but skips certificate validation):
  - Set `DATABASE_SSL_NO_VERIFY=true`, or
  - Set `DATABASE_SSL_LIBPQ_COMPAT=true` (to make `sslmode=require` behave like libpq), or
  - Change `DATABASE_URL` to use `sslmode=no-verify` (if you control the URL)
- Recommended fix (encrypted + validates server):
  - Download the AWS RDS CA bundle and set `DATABASE_SSL_CA_FILE=/path/to/rds-ca-bundle.pem`

### Migration Issues
- Verify DATABASE_URL is correct
- Check database user has CREATE TABLE permissions
- Review migration script output for specific errors

## Maintenance

### Regular Backups
AWS RDS provides automated backups. Configure:
- Backup retention period (7-35 days)
- Backup window during low-traffic periods

### Monitoring
Monitor your database using:
- AWS CloudWatch metrics
- RDS Performance Insights
- Query execution logs
