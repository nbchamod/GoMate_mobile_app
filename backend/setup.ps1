# GoMate Backend Setup Script for Windows
# Run with: powershell -ExecutionPolicy Bypass -File setup.ps1

Write-Host "🚀 GoMate Backend Setup Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# Check if Node.js is installed
Write-Host "📦 Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check if npm is available
Write-Host "📦 Checking npm installation..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm is available: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not available" -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Check if .env file exists
Write-Host "⚙️  Checking environment configuration..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "✅ .env file found" -ForegroundColor Green
} else {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ .env file created. Please review and update the configuration." -ForegroundColor Green
    Write-Host "⚠️  Important: Update MongoDB URI and JWT secret in .env file" -ForegroundColor Yellow
}

# Check MongoDB installation
Write-Host "🗄️  Checking MongoDB installation..." -ForegroundColor Yellow
try {
    $mongoVersion = mongo --version 2>$null
    if ($mongoVersion) {
        Write-Host "✅ MongoDB is installed locally" -ForegroundColor Green
        Write-Host "💡 To start MongoDB: net start MongoDB" -ForegroundColor Cyan
    } else {
        Write-Host "⚠️  MongoDB not found locally. You can:" -ForegroundColor Yellow
        Write-Host "   1. Install MongoDB locally: https://www.mongodb.com/try/download/community" -ForegroundColor Cyan
        Write-Host "   2. Use MongoDB Atlas: https://www.mongodb.com/atlas" -ForegroundColor Cyan
    }
} catch {
    Write-Host "⚠️  MongoDB not found locally. Consider using MongoDB Atlas." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup completed! Next steps:" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host "1. Review and update .env file with your MongoDB URI" -ForegroundColor White
Write-Host "2. Start MongoDB service (if using local installation):" -ForegroundColor White
Write-Host "   net start MongoDB" -ForegroundColor Gray
Write-Host "3. Seed the database with sample data:" -ForegroundColor White
Write-Host "   npm run seed" -ForegroundColor Gray
Write-Host "4. Start the development server:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host "5. Server will be available at: http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "📚 For detailed documentation, see README.md" -ForegroundColor Cyan
Write-Host "🆘 For help, visit: https://github.com/your-repo/gomate-backend" -ForegroundColor Cyan