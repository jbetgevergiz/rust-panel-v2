# Rust Server Lifecycle Manager v2 - Installation Guide

Complete step-by-step installation guide for the Rust Server Lifecycle Manager v2.

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Prerequisites](#prerequisites)
3. [Quick Installation (One-Liner)](#quick-installation-one-liner)
4. [Manual Installation](#manual-installation)
5. [SteamCMD Setup](#steamcmd-setup)
6. [Database Initialization](#database-initialization)
7. [Service Configuration](#service-configuration)
8. [Verification](#verification)
9. [Troubleshooting](#troubleshooting)
10. [Uninstallation](#uninstallation)

## System Requirements

### Minimum Requirements
- **OS**: Linux (Ubuntu 20.04 LTS or later, Debian 10+)
- **CPU**: 4 cores (2 cores minimum for single server)
- **RAM**: 8GB (4GB minimum)
- **Disk**: 100GB (20GB for Rust server + 20GB for backups minimum)
- **Network**: 100Mbps internet connection

### Recommended Requirements
- **OS**: Ubuntu 24.04 LTS
- **CPU**: 8+ cores
- **RAM**: 16GB
- **Disk**: 500GB+ SSD
- **Network**: 1Gbps internet connection

### Supported Operating Systems
- Ubuntu 20.04 LTS ✓
- Ubuntu 22.04 LTS ✓
- Ubuntu 24.04 LTS ✓
- Debian 10 ✓
- Debian 11 ✓
- Debian 12 ✓

## Prerequisites

Before starting, ensure you have:

1. **Root or sudo access** - Installation requires elevated privileges
2. **Git** - For cloning the repository
3. **Node.js 18+** - Runtime for the application
4. **npm or yarn** - Package manager
5. **systemd** - Service management (standard on all modern Linux distributions)

### Pre-Installation Checklist

```bash
# Check Node.js version (should be 18.0.0 or higher)
node --version

# Check npm version (should be 8.0.0 or higher)
npm --version

# Check available disk space (need at least 100GB free)
df -h /

# Check available RAM
free -h

# Verify systemd is running
systemctl --version
```

## Quick Installation (One-Liner)

For experienced users on a clean Ubuntu 24.04 system:

```bash
curl -sL https://raw.githubusercontent.com/your-repo/rust-panel-v2/main/install.sh | bash
```

This will:
- Install all dependencies
- Download and extract the application
- Create necessary directories
- Initialize the database
- Start services automatically
- Display the portal URL

**Expected time**: 10-15 minutes (depends on internet speed)

## Manual Installation

### Step 1: Prepare the System

```bash
# Update package manager
sudo apt-get update
sudo apt-get upgrade -y

# Install system dependencies
sudo apt-get install -y \
  build-essential \
  curl \
  wget \
  git \
  python3 \
  libncurses5-dev \
  libssl-dev \
  zlib1g-dev \
  libbz2-dev

# Install Node.js 18+ (using NodeSource repository)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### Step 2: Create Application Directory

```bash
# Create application home
sudo mkdir -p /opt/rust-panel-v2
sudo chown $USER:$USER /opt/rust-panel-v2
cd /opt/rust-panel-v2

# Create subdirectories
mkdir -p {backend,frontend,data,logs,backups}
```

### Step 3: Clone Repository

```bash
cd /opt/rust-panel-v2

# Clone the repository (replace with actual repo URL)
git clone https://github.com/your-repo/rust-panel-v2.git .

# Or copy from source
# cp -r ~/rust-panel-v2/* .
```

### Step 4: Install Backend Dependencies

```bash
cd /opt/rust-panel-v2/backend

# Install npm packages
npm install

# Install optional dependencies (SteamCMD helpers)
npm install -g steamcmd 2>/dev/null || true
```

### Step 5: Install Frontend Dependencies

```bash
cd /opt/rust-panel-v2/frontend

# Install npm packages
npm install

# Build production bundle
npm run build
```

## SteamCMD Setup

### Automatic SteamCMD Installation

The application can auto-install SteamCMD on first run:

```bash
# The backend will detect missing SteamCMD and install automatically
cd /opt/rust-panel-v2/backend
npm start
```

### Manual SteamCMD Installation

If automatic installation fails:

```bash
# Create SteamCMD directory
sudo mkdir -p /opt/steamcmd
sudo chown $USER:$USER /opt/steamcmd
cd /opt/steamcmd

# For Linux systems
curl -sqL "https://steamcdn-a.akamaihd.net/client/installer/steamcmd_linux.tar.gz" | tar xvz

# Make executable
chmod +x steamcmd.sh

# Verify installation
./steamcmd.sh +quit
```

### Verify SteamCMD Installation

```bash
# Check SteamCMD is working
/opt/steamcmd/steamcmd.sh +login anonymous +app_info_update 1 +quit
```

## Database Initialization

### Automatic Database Setup

The application initializes the database automatically on first run:

```bash
cd /opt/rust-panel-v2/backend
npm start
```

This will:
- Create SQLite database at `/opt/rust-panel-v2/data/servers.db`
- Initialize all required tables
- Create necessary indices
- Enable foreign keys

### Manual Database Initialization

If you need to manually initialize:

```bash
cd /opt/rust-panel-v2/backend

# Initialize database
node -e "
const db = require('./src/db/db');
db.initializeDatabase().then(() => {
  console.log('Database initialized successfully');
  process.exit(0);
}).catch(err => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
"
```

### Database Backup

```bash
# Create database backup
cp /opt/rust-panel-v2/data/servers.db /opt/rust-panel-v2/data/servers.db.backup.$(date +%Y%m%d_%H%M%S)

# Verify backup
sqlite3 /opt/rust-panel-v2/data/servers.db.backup.* ".tables"
```

## Service Configuration

### Create Systemd Service Files

#### Backend Service

```bash
sudo tee /etc/systemd/system/rust-panel-backend.service > /dev/null << 'EOF'
[Unit]
Description=Rust Panel Backend
After=network.target
Wants=rust-panel-backend.service

[Service]
Type=simple
User=rust-panel
WorkingDirectory=/opt/rust-panel-v2/backend
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=5s
StandardOutput=journal
StandardError=journal

Environment="NODE_ENV=production"
Environment="PORT=3001"
Environment="DATABASE_PATH=/opt/rust-panel-v2/data/servers.db"
Environment="SERVERS_BASE_PATH=/opt/rust-panel-v2/servers"
Environment="STEAMCMD_PATH=/opt/steamcmd"

[Install]
WantedBy=multi-user.target
EOF
```

#### Frontend Service

```bash
sudo tee /etc/systemd/system/rust-panel-frontend.service > /dev/null << 'EOF'
[Unit]
Description=Rust Panel Frontend
After=network.target
Wants=rust-panel-frontend.service

[Service]
Type=simple
User=rust-panel
WorkingDirectory=/opt/rust-panel-v2/frontend
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=5s
StandardOutput=journal
StandardError=journal

Environment="NODE_ENV=production"
Environment="PORT=3000"
Environment="NEXT_PUBLIC_API_URL=http://localhost:3001"

[Install]
WantedBy=multi-user.target
EOF
```

### Create Application User

```bash
# Create dedicated user
sudo useradd -r -s /bin/bash -d /opt/rust-panel-v2 rust-panel

# Set permissions
sudo chown -R rust-panel:rust-panel /opt/rust-panel-v2
sudo chmod -R 755 /opt/rust-panel-v2
sudo chmod -R 755 /opt/steamcmd
```

### Register and Start Services

```bash
# Reload systemd daemon
sudo systemctl daemon-reload

# Enable services to start on boot
sudo systemctl enable rust-panel-backend
sudo systemctl enable rust-panel-frontend

# Start services
sudo systemctl start rust-panel-backend
sudo systemctl start rust-panel-frontend

# Verify services are running
sudo systemctl status rust-panel-backend
sudo systemctl status rust-panel-frontend
```

## Environment Configuration

### Create .env File

```bash
cat > /opt/rust-panel-v2/.env << 'EOF'
# Backend Configuration
NODE_ENV=production
BACKEND_PORT=3001
DATABASE_PATH=/opt/rust-panel-v2/data/servers.db

# Server Configuration
SERVERS_BASE_PATH=/opt/rust-panel-v2/servers
STEAMCMD_PATH=/opt/steamcmd
BACKUPS_PATH=/opt/rust-panel-v2/backups

# Port Pool Configuration
PORT_POOL_START=28015
PORT_POOL_END=28050

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# Frontend Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_API_TIMEOUT=30000

# Security
ENABLE_SSL=false
SSL_CERT_PATH=/etc/ssl/certs/rust-panel.crt
SSL_KEY_PATH=/etc/ssl/private/rust-panel.key
EOF

# Secure the .env file
chmod 600 /opt/rust-panel-v2/.env
```

## Verification

### Health Checks

```bash
# Check backend is responding
curl -s http://localhost:3001/health | jq .

# Check frontend is accessible
curl -s http://localhost:3000 | head -20

# Check database connection
sqlite3 /opt/rust-panel-v2/data/servers.db ".tables"

# Check SteamCMD
/opt/steamcmd/steamcmd.sh +login anonymous +quit
```

### Log Inspection

```bash
# View backend logs
sudo journalctl -u rust-panel-backend -f

# View frontend logs
sudo journalctl -u rust-panel-frontend -f

# View application logs
tail -f /opt/rust-panel-v2/logs/*.log
```

### First Launch Test

```bash
# Create first test server
curl -X POST http://localhost:3001/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "test-server",
    "map_size": 3500,
    "max_players": 100,
    "wipe_cadence": "weekly"
  }'
```

## Post-Installation Configuration

### Set Up Backups

```bash
# Create backup directory
mkdir -p /opt/rust-panel-v2/backups

# Set up backup rotation (optional)
cat > /etc/cron.daily/rust-panel-backups << 'EOF'
#!/bin/bash
/opt/rust-panel-v2/scripts/backup.sh
EOF

chmod +x /etc/cron.daily/rust-panel-backups
```

### Configure Firewall

```bash
# If using ufw
sudo ufw allow 3000/tcp
sudo ufw allow 3001/tcp
sudo ufw allow 28015:28050/udp
sudo ufw allow 28015:28050/tcp
sudo ufw reload

# If using iptables
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 3001 -j ACCEPT
sudo iptables -A INPUT -p udp --dport 28015:28050 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 28015:28050 -j ACCEPT
```

### Configure Reverse Proxy (Optional)

For production, use Nginx as reverse proxy:

```bash
sudo tee /etc/nginx/sites-available/rust-panel << 'EOF'
upstream rust_panel_api {
  server localhost:3001;
}

upstream rust_panel_web {
  server localhost:3000;
}

server {
  listen 80;
  server_name your-domain.com;

  location /api {
    proxy_pass http://rust_panel_api;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }

  location / {
    proxy_pass http://rust_panel_web;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
EOF

sudo ln -s /etc/nginx/sites-available/rust-panel /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Troubleshooting

### Services Won't Start

```bash
# Check service status and errors
sudo systemctl status rust-panel-backend
sudo journalctl -u rust-panel-backend -n 50

# Check if ports are in use
sudo lsof -i :3000
sudo lsof -i :3001

# Verify file permissions
ls -la /opt/rust-panel-v2/
```

### Database Connection Issues

```bash
# Check database file exists
ls -la /opt/rust-panel-v2/data/servers.db

# Verify database integrity
sqlite3 /opt/rust-panel-v2/data/servers.db "PRAGMA integrity_check;"

# Reset database (WARNING: deletes all data)
rm /opt/rust-panel-v2/data/servers.db
npm start  # Will recreate
```

### SteamCMD Issues

```bash
# Check SteamCMD path
which steamcmd || echo "SteamCMD not found"

# Verify SteamCMD works
/opt/steamcmd/steamcmd.sh +login anonymous +app_info_update 1 +quit

# Check disk space
df -h /opt/steamcmd
```

### Memory Issues

```bash
# Check current memory usage
free -h

# Increase Node.js heap size
export NODE_OPTIONS="--max-old-space-size=4096"

# Add to service file
# Environment="NODE_OPTIONS=--max-old-space-size=4096"
```

## Uninstallation

### Complete Removal

```bash
# Stop services
sudo systemctl stop rust-panel-backend
sudo systemctl stop rust-panel-frontend

# Disable services
sudo systemctl disable rust-panel-backend
sudo systemctl disable rust-panel-frontend

# Remove service files
sudo rm /etc/systemd/system/rust-panel-*.service

# Remove application directory
sudo rm -rf /opt/rust-panel-v2

# Remove SteamCMD (optional)
sudo rm -rf /opt/steamcmd

# Remove application user
sudo userdel -r rust-panel

# Reload systemd
sudo systemctl daemon-reload
```

### Keep Data

If you want to keep backups and database:

```bash
# Backup data
mkdir ~/rust-panel-backup
cp -r /opt/rust-panel-v2/data ~/rust-panel-backup/
cp -r /opt/rust-panel-v2/backups ~/rust-panel-backup/
cp -r /opt/rust-panel-v2/servers ~/rust-panel-backup/

# Remove application
sudo rm -rf /opt/rust-panel-v2

# Data is preserved in ~/rust-panel-backup/
```

## Next Steps

After successful installation:

1. **Access the Portal**: Open http://localhost:3000 in your browser
2. **Read QUICK_START.md**: Get up to speed in 5 minutes
3. **Review USAGE.md**: Detailed feature documentation
4. **Check Status**: Run `sudo systemctl status rust-panel-*`

## Support

For issues:
- Check **TROUBLESHOOTING.md** for common problems
- Review logs: `sudo journalctl -u rust-panel-backend -f`
- Check **FAQ.md** for frequently asked questions
- Open an issue on GitHub with:
  - Output of `sudo systemctl status rust-panel-*`
  - Last 50 lines of logs
  - System information (OS, RAM, CPU)

## Version Information

- **Application**: Rust Server Lifecycle Manager v2
- **Latest Version**: 2.0.0
- **Release Date**: 2024
- **License**: MIT
