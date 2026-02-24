# Deployment Guide - Rust Server Lifecycle Manager Backend v2

## Prerequisites

- Node.js 18+ installed
- Ubuntu/Debian Linux (recommended) or Windows Server 2019+
- 20+ GB free disk space (minimum)
- Network access for SteamCMD downloads

## System Setup

### Linux (Ubuntu 20.04+)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install dependencies
sudo apt install -y build-essential python3 curl wget

# Create application directory
sudo mkdir -p /opt/rust-server-manager
sudo chown $USER:$USER /opt/rust-server-manager
cd /opt/rust-server-manager

# Create data directory
mkdir -p /data/rust-servers
mkdir -p logs

# Create SteamCMD directory
mkdir -p /opt/steamcmd
```

### Windows

1. Download and install Node.js 18+ from https://nodejs.org/
2. Create directories:
   - `C:\RustServerManager\` (app directory)
   - `D:\RustServers\` (servers directory)
   - `C:\SteamCMD\` (SteamCMD directory)

## Installation

```bash
# Clone or copy project files
cd /opt/rust-server-manager

# Install npm dependencies
npm install

# Build TypeScript
npm run build

# Copy and configure environment
cp .env.example .env
nano .env  # Edit configuration
```

## Environment Configuration

Edit `.env` with your deployment settings:

```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

DATABASE_PATH=/opt/rust-server-manager/data/servers.db
SERVERS_BASE_PATH=/data/rust-servers
STEAMCMD_PATH=/opt/steamcmd

PORT_POOL_START=28015
PORT_POOL_END=28050

# Wipe scheduler runs every 5 minutes
WIPE_CHECK_INTERVAL_MS=300000
AUTO_BACKUP_BEFORE_WIPE=true

# Monitoring runs every 5 minutes
MONITORING_INTERVAL_MS=300000
STATS_RETENTION_DAYS=3

# RCON settings
RCON_TIMEOUT_MS=5000
RCON_MAX_RETRIES=3

# Security
JWT_SECRET=your-super-secret-key-change-this
BCRYPT_ROUNDS=10

# Logging
LOG_LEVEL=info
LOG_FILE=/opt/rust-server-manager/logs/server.log

# API
API_PREFIX=/api
CORS_ORIGIN=http://your-frontend-domain.com
```

## Running the Application

### Development

```bash
npm run dev
```

### Production with PM2

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start dist/index.js --name rust-server-manager

# Setup auto-start on reboot
pm2 startup
pm2 save

# Monitor
pm2 logs rust-server-manager
```

### Systemd Service (Linux)

Create `/etc/systemd/system/rust-server-manager.service`:

```ini
[Unit]
Description=Rust Server Lifecycle Manager
After=network.target

[Service]
Type=simple
User=nodejs
WorkingDirectory=/opt/rust-server-manager
ExecStart=/usr/bin/node /opt/rust-server-manager/dist/index.js
Restart=on-failure
RestartSec=10s

# Resource limits
MemoryMax=2G
CPUQuota=80%

# Logging
StandardOutput=journal
StandardError=journal
SyslogIdentifier=rust-server-manager

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl daemon-reload
sudo systemctl enable rust-server-manager
sudo systemctl start rust-server-manager
sudo journalctl -u rust-server-manager -f
```

## Reverse Proxy Setup (Nginx)

Create `/etc/nginx/sites-available/rust-server-manager`:

```nginx
upstream rust_backend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    server_name api.yourserver.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourserver.com;

    # SSL certificates (use Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/api.yourserver.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourserver.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    # Reverse proxy
    location / {
        proxy_pass http://rust_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts for long-running operations
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/rust-server-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Setup SSL with Let's Encrypt
sudo certbot certonly --nginx -d api.yourserver.com
```

## Database Management

### Initial Setup

```bash
npm run migrate
```

### Backup Database

```bash
# Backup SQLite database
cp data/servers.db backups/servers.db.$(date +%Y%m%d_%H%M%S)
```

### Restore Database

```bash
# Stop application
pm2 stop rust-server-manager

# Restore backup
cp backups/servers.db.YYYYMMDD_HHMMSS data/servers.db

# Start application
pm2 start rust-server-manager
```

## Firewall Configuration

### UFW (Ubuntu)

```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow game server ports
sudo ufw allow 28015:28050/udp
sudo ufw allow 28015:28050/tcp

# RCON ports (if direct access needed)
sudo ufw allow 28016:28051/tcp

# Enable firewall
sudo ufw enable
```

## Monitoring and Maintenance

### Log Monitoring

```bash
# Real-time logs
tail -f /opt/rust-server-manager/logs/server.log

# Error logs
tail -f /opt/rust-server-manager/logs/error.log

# Search logs
grep "error\|failed\|exception" /opt/rust-server-manager/logs/server.log
```

### Disk Space Management

```bash
# Check disk usage
df -h /data/rust-servers

# List largest server folders
du -sh /data/rust-servers/* | sort -h

# Backup cleanup (keep only last 10 per server)
find /data/rust-servers/backups -type f -printf '%T@ %p\n' | \
  sort -rn | tail -n +11 | cut -d' ' -f2- | xargs rm -f
```

### Performance Monitoring

```bash
# CPU and memory usage
top

# Process monitoring
ps aux | grep node

# Network connections
netstat -tlnp | grep -E "280[0-9]{2}|3000"
```

## Scaling for Multiple Servers

### Recommended Setup

- **Small (1-5 servers)**: Single instance, 2GB RAM minimum
- **Medium (6-20 servers)**: Single instance, 4GB RAM minimum
- **Large (20+ servers)**: Multi-instance with load balancing

### Load Balancing with Nginx Upstream

```nginx
upstream rust_backend {
    least_conn;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
    server 127.0.0.1:3003;
}
```

### Running Multiple Instances

```bash
# Start 3 instances with PM2
pm2 start dist/index.js -i 3 --name rust-server-manager

# Configure ports in each instance via environment
PORT=3001 npm start &
PORT=3002 npm start &
PORT=3003 npm start &
```

## Backup Strategy

### Automated Backups

```bash
# Create cron job for daily database backups
crontab -e

# Add:
0 2 * * * cp /opt/rust-server-manager/data/servers.db \
  /opt/rust-server-manager/backups/servers.db.$(date +\%Y\%m\%d)
```

### Cloud Storage Sync (Optional)

```bash
# Install rclone
curl https://rclone.org/install.sh | sudo bash

# Configure cloud storage
rclone config

# Sync backups to cloud
rclone sync /opt/rust-server-manager/backups/ \
  gdrive:/rust-server-backups --delete
```

## Troubleshooting Deployment

### Application Won't Start

```bash
# Check for port conflicts
lsof -i :3000

# Verify Node.js installation
node --version
npm --version

# Check permissions
ls -la /opt/rust-server-manager/

# Review startup logs
pm2 logs rust-server-manager
```

### Database Lock Errors

```bash
# Ensure single process is running
ps aux | grep "node.*dist/index"

# Remove stale lock files
rm /opt/rust-server-manager/data/*.db-shm
rm /opt/rust-server-manager/data/*.db-wal
```

### Memory Leaks

```bash
# Monitor with Node inspector
node --inspect dist/index.js

# Or use heapdump
npm install heapdump
# Access at chrome://inspect
```

## Production Checklist

- [ ] Environment variables configured
- [ ] Database backed up
- [ ] SteamCMD installed and tested
- [ ] SSL certificates installed
- [ ] Firewall rules configured
- [ ] Process manager (PM2/Systemd) set up
- [ ] Log rotation configured
- [ ] Monitoring/alerting set up
- [ ] Backup schedule created
- [ ] CORS origin configured
- [ ] JWT secret changed
- [ ] RCON password configured in code
- [ ] Health check endpoint tested
- [ ] Performance baseline established

## Support and Maintenance

### Regular Maintenance Tasks

- **Weekly**: Check disk space, review logs for errors
- **Monthly**: Update Node.js/dependencies, database optimization
- **Quarterly**: Security patches, backup restoration test
- **Annually**: Performance review, capacity planning

### Emergency Procedures

#### Restart Application
```bash
pm2 restart rust-server-manager
```

#### Full System Recovery
```bash
# Stop app
pm2 stop rust-server-manager

# Check for stuck processes
ps aux | grep RustDedicated

# Kill stuck processes if needed
killall -9 RustDedicated

# Restart app
pm2 start rust-server-manager
```

#### Restore from Backup
```bash
# Stop app
pm2 stop rust-server-manager

# Restore backup
cp backups/servers.db.BACKUP data/servers.db

# Restart
pm2 start rust-server-manager
```
