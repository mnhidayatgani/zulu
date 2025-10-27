#!/bin/bash

# Zulu Development Archive Creator
# This script creates a compressed archive ready for development on another PC

echo "🚀 Creating Zulu Development Archive..."
echo "========================================"

# Set archive name with timestamp
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
ARCHIVE_NAME="zulu-dev-${TIMESTAMP}.tar.gz"
OUTPUT_PATH="${HOME}/Desktop/${ARCHIVE_NAME}"

# Change to project directory
cd "$(dirname "$0")"

echo ""
echo "📦 Compressing project files..."
echo "Output: ${OUTPUT_PATH}"
echo ""

# Create tar.gz archive excluding unnecessary files
tar -czf "${OUTPUT_PATH}" \
  --exclude='node_modules' \
  --exclude='.next' \
  --exclude='out' \
  --exclude='.git' \
  --exclude='dist' \
  --exclude='build' \
  --exclude='.DS_Store' \
  --exclude='*.log' \
  --exclude='.env.local' \
  --exclude='.env.production' \
  --exclude='coverage' \
  --exclude='.vscode' \
  --exclude='.idea' \
  --exclude='*.swp' \
  --exclude='*.swo' \
  --exclude='.cache' \
  --exclude='tmp' \
  --exclude='temp' \
  --exclude='*.tmp' \
  .

# Check if archive was created successfully
if [ -f "${OUTPUT_PATH}" ]; then
  # Get file size
  SIZE=$(du -h "${OUTPUT_PATH}" | cut -f1)
  
  echo ""
  echo "✅ Archive created successfully!"
  echo "========================================"
  echo "📁 File: ${ARCHIVE_NAME}"
  echo "📍 Location: ${OUTPUT_PATH}"
  echo "💾 Size: ${SIZE}"
  echo ""
  echo "📋 Next steps on new PC:"
  echo "  1. Copy ${ARCHIVE_NAME} to new PC"
  echo "  2. Extract: tar -xzf ${ARCHIVE_NAME}"
  echo "  3. cd zulu"
  echo "  4. cp .env.example .env.local"
  echo "  5. Edit .env.local with your API keys"
  echo "  6. npm install"
  echo "  7. npm run dev"
  echo ""
  echo "🔑 Required API Keys (add to .env.local):"
  echo "  - ENCRYPTION_KEY (generate: openssl rand -base64 32)"
  echo "  - CSRF_SECRET (generate: openssl rand -hex 32)"
  echo "  - NEXT_PUBLIC_SUPABASE_URL"
  echo "  - NEXT_PUBLIC_SUPABASE_ANON_KEY"
  echo "  - SUPABASE_SERVICE_ROLE"
  echo "  - OPENAI_API_KEY (optional)"
  echo "  - GROQ_API_KEY (optional)"
  echo ""
  echo "📚 Documentation included:"
  echo "  - INSTALL.md - Installation guide"
  echo "  - DEPLOYMENT_QUICKSTART.md - Quick deployment"
  echo "  - DEVELOPMENT_ROADMAP.md - Feature roadmap"
  echo "  - README.md - Project overview"
  echo ""
else
  echo "❌ Error: Failed to create archive"
  exit 1
fi
