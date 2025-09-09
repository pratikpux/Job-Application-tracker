#!/bin/bash

# Deployment script for Job Tracker Application
set -e

echo "🚀 Starting deployment process..."

# Check if required environment variables are set
if [ -z "$RENDER_API_KEY" ]; then
    echo "❌ RENDER_API_KEY environment variable is not set"
    exit 1
fi

# Build and test backend
echo "🔧 Building and testing backend..."
cd backend
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m spacy download en_core_web_sm

# Run backend tests
echo "🧪 Running backend tests..."
python -m pytest tests/ -v

# Build and test frontend
echo "🔧 Building and testing frontend..."
cd ..
npm ci
npm run test -- --watchAll=false
npm run build

# Deploy to Render using API
echo "🚀 Deploying to Render..."

# Deploy backend
echo "📡 Deploying backend service..."
curl -X POST \
  -H "Authorization: Bearer $RENDER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"clearCache": true}' \
  "https://api.render.com/v1/services/$BACKEND_SERVICE_ID/deploys"

# Wait for backend deployment
echo "⏳ Waiting for backend deployment..."
sleep 60

# Deploy frontend
echo "📡 Deploying frontend service..."
curl -X POST \
  -H "Authorization: Bearer $RENDER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"clearCache": true}' \
  "https://api.render.com/v1/services/$FRONTEND_SERVICE_ID/deploys"

# Health check
echo "🏥 Performing health checks..."
sleep 120

# Check backend health
BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL/health")
if [ "$BACKEND_STATUS" -eq 200 ]; then
    echo "✅ Backend health check passed"
else
    echo "❌ Backend health check failed (Status: $BACKEND_STATUS)"
    exit 1
fi

# Check frontend health
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL")
if [ "$FRONTEND_STATUS" -eq 200 ]; then
    echo "✅ Frontend health check passed"
else
    echo "❌ Frontend health check failed (Status: $FRONTEND_STATUS)"
    exit 1
fi

echo "🎉 Deployment completed successfully!"
echo "🌐 Backend URL: $BACKEND_URL"
echo "🌐 Frontend URL: $FRONTEND_URL"
