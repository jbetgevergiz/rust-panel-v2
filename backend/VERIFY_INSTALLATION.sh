#!/bin/bash

echo "🔍 Rust Server Lifecycle Manager v2 - Installation Verification"
echo "================================================================"
echo ""

cd "$(dirname "$0")"

# Check directories
echo "📁 Checking Directory Structure..."
for dir in src src/db src/steamcmd src/servers src/monitoring src/routes src/middleware src/utils tests; do
    if [ -d "$dir" ]; then
        echo "  ✅ $dir"
    else
        echo "  ❌ $dir (missing)"
    fi
done

echo ""
echo "📄 Checking Configuration Files..."
for file in package.json tsconfig.json .env.example .eslintrc.json .gitignore; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file (missing)"
    fi
done

echo ""
echo "📚 Checking Source Files..."
files=(
    "src/index.ts"
    "src/app.ts"
    "src/db/db.ts"
    "src/db/schema.ts"
    "src/steamcmd/steamcmd-client.ts"
    "src/servers/server-manager.ts"
    "src/servers/wipe-scheduler.ts"
    "src/servers/backup-manager.ts"
    "src/servers/port-manager.ts"
    "src/servers/rcon-client.ts"
    "src/monitoring/stats-collector.ts"
    "src/routes/servers.ts"
    "src/routes/wipes.ts"
    "src/routes/backups.ts"
    "src/routes/monitoring.ts"
    "src/routes/console.ts"
    "src/routes/system.ts"
    "src/middleware/error-handler.ts"
    "src/utils/logger.ts"
    "src/utils/errors.ts"
    "src/utils/validation.ts"
)

count=0
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
        ((count++))
    else
        echo "  ❌ $file (missing)"
    fi
done

echo ""
echo "📖 Checking Documentation Files..."
docs=(
    "README.md"
    "QUICKSTART.md"
    "DEPLOYMENT.md"
    "API.md"
    "IMPLEMENTATION_SUMMARY.md"
    "PROJECT_STRUCTURE.md"
)

doc_count=0
for doc in "${docs[@]}"; do
    if [ -f "$doc" ]; then
        echo "  ✅ $doc"
        ((doc_count++))
    else
        echo "  ❌ $doc (missing)"
    fi
done

echo ""
echo "📊 Summary"
echo "=========="
echo "Source files found: $count/21"
echo "Documentation files found: $doc_count/6"
echo ""

if [ $count -eq 21 ] && [ $doc_count -eq 6 ]; then
    echo "✅ Installation appears COMPLETE!"
    echo ""
    echo "📝 Next Steps:"
    echo "1. npm install"
    echo "2. cp .env.example .env"
    echo "3. npm run build"
    echo "4. npm start"
    echo ""
    echo "📚 Documentation:"
    echo "- QUICKSTART.md - Get started in 5 minutes"
    echo "- README.md - Full documentation"
    echo "- API.md - API reference"
    echo "- DEPLOYMENT.md - Production deployment"
else
    echo "⚠️  Some files are missing. Please check the output above."
fi
