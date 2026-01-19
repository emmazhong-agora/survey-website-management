# Agora Survey Management System - Setup Instructions

## Quick Start Guide

This survey management platform requires an AWS RDS PostgreSQL database to store survey data and responses.

### Step 1: Set Up AWS RDS Database

1. **Create RDS PostgreSQL Instance** (if you haven't already):
   - Go to AWS RDS Console
   - Click "Create database"
   - Choose PostgreSQL engine
   - Select appropriate instance size (t3.micro for testing)
   - Set master username and password
   - Configure VPC and security groups to allow connections
   - Note your database endpoint

2. **Get Your Connection String**:
   ```
   postgresql://username:password@your-db-endpoint.rds.amazonaws.com:5432/database_name
   ```

### Step 2: Configure Environment Variables

In the v0 sidebar, go to **Vars** section and add:

1. **DATABASE_URL**: Your AWS RDS connection string
   ```
   postgresql://admin:yourpassword@mydb.abc123.us-east-1.rds.amazonaws.com:5432/surveys
   ```

2. **AUTH_SECRET**: Random secret for JWT tokens (32+ characters)
   ```
   your-super-secret-jwt-key-change-this-in-production
   ```

### Step 3: Run Database Migrations

The database tables will be created automatically when you first access the application, or you can run migrations manually:

```bash
npm run db:migrate
```

This creates the following tables:
- `admin_users` - Admin accounts for login
- `surveys` - Survey definitions
- `questions` - Survey questions
- `survey_responses` - User responses
- `response_answers` - Individual answers

### Step 4: Login

Visit `/login` and use the default credentials:
- **Username**: `admin`
- **Password**: `admin123`

**Important**: Change the default password after first login!

### Step 5: Start Creating Surveys

1. Go to Admin Dashboard → Create Survey
2. Add questions (text, multiple choice, rating, yes/no)
3. Activate the survey
4. Copy the shareable link
5. Share with your technical support customers
6. View responses in the admin panel

## AWS RDS Security Best Practices

1. **Use Security Groups**: Only allow connections from your application's IP
2. **Enable SSL**: Set `ssl: { rejectUnauthorized: false }` in production
3. **Use IAM Authentication**: For enhanced security (optional)
4. **Regular Backups**: Enable automated backups in RDS
5. **Monitor Connections**: Use CloudWatch to track database performance

## Troubleshooting

### Connection Refused Error
- Verify DATABASE_URL is set correctly
- Check RDS security group allows inbound connections on port 5432
- Ensure RDS instance is publicly accessible (if needed)
- Verify VPC and subnet configurations

### Authentication Errors
- Verify username/password in connection string
- Check RDS master credentials
- Ensure database name exists

### SSL Errors
- If you see `self-signed certificate in certificate chain`:
  - Recommended: download the AWS RDS CA bundle and set `DATABASE_SSL_CA_FILE=/path/to/rds-ca-bundle.pem`
  - Quick workaround: set `DATABASE_SSL_NO_VERIFY=true` (or `DATABASE_SSL_LIBPQ_COMPAT=true`)

## Need Help?

Contact Agora Technical Support team for assistance with setup or configuration issues.

## Deploy to EC2 (Ubuntu + nginx)

On your EC2 instance (after you have copied the project to e.g. `/var/www/survey-app`):

```bash
cd /var/www/survey-app
sudo chmod +x ./scripts/deploy-ubuntu-nginx.sh

# Option A (recommended): provide an env file
sudo ./scripts/deploy-ubuntu-nginx.sh \
  --app-dir /var/www/survey-app \
  --server-name 13.214.53.38 \
  --env-file /var/www/survey-app/.env.production

# Option B: pass env vars (note: uses sudo -E)
export DATABASE_URL='postgresql://...'
export AUTH_SECRET='...'
sudo -E ./scripts/deploy-ubuntu-nginx.sh \
  --app-dir /var/www/survey-app \
  --server-name 13.214.53.38
```
