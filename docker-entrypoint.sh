#!/bin/sh
set -e

echo "🚀 Starting TicketOps Web..."

# Default values
API_BASE_URL=${API_BASE_URL:-http://localhost:8080}
API_KEY=${API_KEY:-}
FRONTEND_VERSION=${FRONTEND_VERSION:-1.0.0}
ENVIRONMENT=${ENVIRONMENT:-dev}

echo "📝 Configuration:"
echo "  API_BASE_URL: $API_BASE_URL"
echo "  FRONTEND_VERSION: $FRONTEND_VERSION"
echo "  ENVIRONMENT: $ENVIRONMENT"

# Create config.json from template using environment variables
echo "⚙️  Generating runtime configuration..."

cat > /usr/share/nginx/html/config/config.json << EOF
{
  "API_BASE_URL": "$API_BASE_URL",
  "API_KEY": "$API_KEY",
  "FRONTEND_VERSION": "$FRONTEND_VERSION",
  "ENVIRONMENT": "$ENVIRONMENT"
}
EOF

echo "✅ Configuration generated successfully!"
cat /usr/share/nginx/html/config/config.json

echo "🌐 Starting Nginx..."
exec "$@"
