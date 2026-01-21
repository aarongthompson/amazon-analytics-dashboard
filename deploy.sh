#!/bin/bash
set -e

echo "Amazon Analytics Dashboard - Deployment Script"
echo "================================================"

if [ -z "$DATABASE_URL" ]; then
    echo "Error: DATABASE_URL environment variable is required"
    echo "Example: postgresql://user:password@localhost:5432/dbname"
    exit 1
fi

if [ -z "$SESSION_SECRET" ]; then
    echo "Warning: SESSION_SECRET not set, generating random secret..."
    export SESSION_SECRET=$(openssl rand -hex 32)
    echo "Generated SESSION_SECRET: $SESSION_SECRET"
    echo "Save this for future deployments!"
fi

echo ""
echo "Step 1: Installing dependencies..."
npm ci --only=production

echo ""
echo "Step 2: Building application..."
npm run build

echo ""
echo "Step 3: Running database migrations..."
npm run db:push

echo ""
echo "Step 4: Starting application..."
echo "Application will be available at http://localhost:5000"
NODE_ENV=production node dist/index.js
