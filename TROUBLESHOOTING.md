# Troubleshooting Guide - Rust Server Lifecycle Manager v2

Comprehensive guide to solving common issues.

## Table of Contents

1. [Startup Issues](#startup-issues)
2. [Server Management Issues](#server-management-issues)
3. [Connection Issues](#connection-issues)
4. [Performance Issues](#performance-issues)
5. [Backup & Restore Issues](#backup--restore-issues)
6. [RCON & Console Issues](#rcon--console-issues)
7. [Database Issues](#database-issues)
8. [SteamCMD Issues](#steamcmd-issues)
9. [System Resource Issues](#system-resource-issues)
10. [Security Issues](#security-issues)

## Startup Issues

### Services Won't Start

**Symptom**: `systemctl start rust-panel-backend` fails

**Diagnosis**:
```bash
# Check status
sudo systemctl status rust-panel-backend

# View detailed errors
sudo journalctl -u rust-panel-backend -n 50

# Check if ports are in use
sudo lsof -i :3001
sudo lsof -i :3000

# Check file permissions
ls -la /opt/rust-panel-v2/
```

**Solutions**:

1. **Port Already In Use**:
```bash
# Find process using port
sudo lsof -i :3001

# Kill process (if safe)
sudo kill -9 PID

# Or change port in service file
sudo nano /etc/systemd/system/rust-panel-backend.service
# Change: Environment="PORT=3002"
```

2. **Permission Denied**:
```bash
# Fix ownership
sudo chown -R rust-panel:rust-panel /opt/rust-panel-v2

# Fix permissions
sudo chmod 755 /opt/rust-panel-v2
sudo chmod 755 /opt/rust-panel-v2/backend
```

3. **Database Lock**:
```bash
# Check if database is locked
lsof /opt/rust-panel-v2/data/servers.db

# Remove lock file
rm /opt/rust-panel-v2/data/servers.db-wal
rm /opt/rust-panel-v2/data/servers.db-shm
```

### Port Already In Use

**Symptom**: "Address already in use" error

**Find what's using the port**:
```bash
# Check port 3001
sudo lsof -i :3001
sudo netstat -tuln | grep 3001

# Check port 3000
sudo lsof -i :3000
sudo netstat -tuln | grep 3000
```

**Solutions**:
```bash
# Option 1: Kill the existing process
sudo kill -9 <PID>

# Option 2: Change ports in .env
nano /opt/rust-panel-v2/.env
# Change: BACKEND_PORT=3002

# Option 3: Use different port range
sudo ufw allow 3002/tcp
```

### Environment Variables Not Set

**Symptom**: "DATABASE_PATH not set" errors

**Solution**:
```bash
# Create .env file
cat > /opt/rust-panel-v2/.env << 'EOF'
NODE_ENV=production
BACKEND_PORT=3001
DATABASE_PATH=/opt/rust-panel-v2/data/servers.db
SERVERS_BASE_PATH=/opt/rust-panel-v2/servers
STEAMCMD_PATH=/opt/steamcmd
EOF

# Source .env in service
sudo nano /etc/systemd/system/rust-panel-backend.service
# Add: EnvironmentFile=/opt/rust-panel-v2/.env

# Reload and restart
sudo systemctl daemon-reload
sudo systemctl restart rust-panel-backend
```

## Server Management Issues

### Server Won't Start

**Symptom**: Server status remains "starting" or changes to "error"

**Diagnosis**:
```bash
# Check backend logs
sudo journalctl -u rust-panel-backend -f

# Check if SteamCMD is installed
ls -la /opt/steamcmd/

# Check server directory exists
ls -la /opt/rust-panel-v2/servers/

# Check disk space
df -h /
```

**Solutions**:

1. **Missing SteamCMD**:
```bash
# Install SteamCMD
mkdir -p /opt/steamcmd
cd /opt/steamcmd
curl -sqL "https://steamcdn-a.akamaihd.net/client/installer/steamcmd_linux.tar.gz" | tar xvz
chmod +x steamcmd.sh
./steamcmd.sh +quit
```

2. **Insufficient Disk Space**:
```bash
# Check free space
df -h /

# Need ~20GB per server + 20GB for backups
# Delete old backups if needed
rm -rf /opt/rust-panel-v2/backups/old-backup.tar.gz
```

3. **Server Files Corrupted**:
```bash
# Delete server directory and recreate
rm -rf /opt/rust-panel-v2/servers/SERVER_ID/
# Server will redownload on next start
```

4. **Process Won't Spawn**:
```bash
# Check for port conflicts
sudo lsof -i :28015

# Check if RustDedicated is executable
ls -la /opt/rust-panel-v2/servers/SERVER_ID/RustDedicated

# Try starting manually
/opt/rust-panel-v2/servers/SERVER_ID/RustDedicated -batchmode +bind 0.0.0.0:28015
```

### Server Crashes Immediately

**Symptom**: Server starts then stops within seconds

**Diagnosis**:
```bash
# Check process exit code
sudo journalctl -u rust-panel-backend -n 100 | grep -i "error\|crash\|exit"

# Check stderr output
cat /opt/rust-panel-v2/logs/*.log | tail -100
```

**Common Causes**:

1. **Invalid Configuration**:
```bash
# Check config values are in range
# Map Size: 1000-4000
# Max Players: 1-500
# In USAGE.md for full ranges
```

2. **Missing Dependencies**:
```bash
# Ubuntu 20.04 dependencies
sudo apt-get install -y libncurses5-dev libssl-dev zlib1g-dev
```

3. **Server Directory Corrupt**:
```bash
# Delete and re-download
rm -rf /opt/rust-panel-v2/servers/SERVER_ID
# Start server again
```

### Server Shows "Stopped" But Won't Stop

**Symptom**: Clicking stop doesn't work, server still running

**Solution**:
```bash
# Find the process
ps aux | grep RustDedicated

# Force kill
sudo kill -9 <PID>

# Verify it's gone
sudo lsof -i :28015
```

### Port Conflicts

**Symptom**: "Port already in use" or "Address already assigned"

**Solution**:
```bash
# Check which ports are in use
sudo netstat -tuln | grep LISTEN

# Change port pool in .env
nano /opt/rust-panel-v2/.env
# PORT_POOL_START=28100
# PORT_POOL_END=28150

# Restart backend
sudo systemctl restart rust-panel-backend
```

## Connection Issues

### Can't Access Portal (http://localhost:3000)

**Diagnosis**:
```bash
# Check frontend is running
sudo systemctl status rust-panel-frontend

# Try direct connection to backend
curl http://localhost:3001/health

# Check if ports are listening
sudo lsof -i :3000
sudo lsof -i :3001

# Check browser can reach localhost
curl http://localhost:3000
```

**Solutions**:

1. **Frontend Not Running**:
```bash
# Check service status
sudo systemctl status rust-panel-frontend

# View errors
sudo journalctl -u rust-panel-frontend -f

# Restart frontend
sudo systemctl restart rust-panel-frontend
```

2. **Port Blocked by Firewall**:
```bash
# Check firewall rules
sudo ufw status

# Allow ports
sudo ufw allow 3000/tcp
sudo ufw allow 3001/tcp
sudo ufw reload
```

3. **Wrong IP/Port**:
```bash
# If accessing from another machine, use machine IP
ping YOUR_SERVER_IP
curl http://YOUR_SERVER_IP:3000

# If accessing locally
curl http://localhost:3000
curl http://127.0.0.1:3000
```

### Can't Connect to Rust Server

**Symptom**: Server appears in Rust browser but won't connect

**Diagnosis**:
```bash
# Check port is listening
sudo lsof -i :28015
sudo netstat -tuln | grep 28015

# Check firewall allows port
sudo ufw status | grep 28015

# Try telnet to port
timeout 2 bash -c 'cat </dev/null >/dev/tcp/localhost/28015' 2>/dev/null && echo "Port open" || echo "Port closed"
```

**Solutions**:

1. **Firewall Blocking**:
```bash
# Allow Rust ports (UDP and TCP)
sudo ufw allow 28015/udp
sudo ufw allow 28015/tcp
sudo ufw allow 28015:28050/udp
sudo ufw allow 28015:28050/tcp
sudo ufw reload
```

2. **Server Not Running**:
```bash
# Check server status in portal
# Or via API
curl http://localhost:3001/api/servers/SERVER_ID

# Check process is running
ps aux | grep RustDedicated

# Check logs
sudo journalctl -u rust-panel-backend -f
```

3. **Wrong Port**:
```bash
# Verify port assignment
curl http://localhost:3001/api/servers/SERVER_ID | jq .port

# Ensure Rust client uses correct port
# In Rust console: connect YOUR_IP:28015
```

4. **Server Crashed**:
```bash
# Check if process is alive
ps aux | grep RustDedicated

# Check logs for crashes
sudo journalctl -u rust-panel-backend | grep -i "crash\|error\|exit"

# Restart server from portal
```

## Performance Issues

### High CPU Usage

**Diagnosis**:
```bash
# Check CPU usage in real-time
top

# Check specific process
ps aux | grep RustDedicated | head -1

# Check player count
curl http://localhost:3001/api/servers/SERVER_ID/stats | jq .player_count
```

**Solutions**:

1. **Too Many Players**:
```bash
# Check current players
curl http://localhost:3001/api/servers/SERVER_ID/stats

# If at max capacity, consider:
# - Increase server resources
# - Create second server
# - Reduce max players setting
```

2. **Weather/Environment Effects**:
```bash
# Disable expensive effects (if supported)
# Reduce radiation
# Reduce NPC count
```

3. **Insufficient Resources**:
```bash
# Check available CPU
nproc
lscpu

# Check system load
uptime
```

### High Memory Usage

**Diagnosis**:
```bash
# Check memory usage
free -h

# Check process memory
ps aux | grep RustDedicated | head -1

# Check detailed memory
pmap -x <PID> | tail -1
```

**Solutions**:

1. **Server Heap Too Small**:
```bash
# Increase Node.js heap
export NODE_OPTIONS="--max-old-space-size=4096"

# Add to service file
sudo nano /etc/systemd/system/rust-panel-backend.service
# Add: Environment="NODE_OPTIONS=--max-old-space-size=4096"
```

2. **Too Many Players**:
```bash
# Same as CPU - check player count and reduce if needed
```

3. **Memory Leak**:
```bash
# Monitor memory over time
watch -n 5 'free -h'

# If constantly increasing, restart service
sudo systemctl restart rust-panel-backend
```

### Slow Dashboard

**Solutions**:

1. **Reduce Refresh Rate**:
```bash
# Edit config to refresh less frequently
nano /opt/rust-panel-v2/frontend/config.js
# Increase: STATS_REFRESH_INTERVAL = 10000
```

2. **Too Many Servers**:
```bash
# Paginate server list
# Or use filters to show only active servers
```

3. **Database Queries Slow**:
```bash
# Optimize database
sqlite3 /opt/rust-panel-v2/data/servers.db "VACUUM;"
sqlite3 /opt/rust-panel-v2/data/servers.db "ANALYZE;"
```

## Backup & Restore Issues

### Backup Fails

**Symptom**: Backup status shows "failed"

**Diagnosis**:
```bash
# Check disk space
df -h /opt/rust-panel-v2

# Check backup directory permissions
ls -la /opt/rust-panel-v2/backups/

# Check logs
sudo journalctl -u rust-panel-backend | grep -i backup
```

**Solutions**:

1. **Insufficient Disk Space**:
```bash
# Free up space
du -sh /opt/rust-panel-v2/servers/*
# Delete old backups
rm /opt/rust-panel-v2/backups/old_backup.tar.gz
```

2. **Permission Denied**:
```bash
# Fix backup directory permissions
sudo chown -R rust-panel:rust-panel /opt/rust-panel-v2/backups
sudo chmod 755 /opt/rust-panel-v2/backups
```

3. **Server Running**:
```bash
# Some backups need server stopped
# Stop server before backup
# Or use "live" backup (if supported)
```

### Restore Fails

**Symptom**: Backup won't restore, server won't start after restore

**Diagnosis**:
```bash
# Verify backup file integrity
tar -tzf /opt/rust-panel-v2/backups/backup.tar.gz | head

# Check server can start
ps aux | grep RustDedicated
```

**Solutions**:

1. **Corrupt Backup**:
```bash
# Try another backup
# Or restore manually:
cd /opt/rust-panel-v2/servers/SERVER_ID
tar -xzf /path/to/backup.tar.gz
```

2. **Insufficient Space**:
```bash
# Restore needs as much space as backup
df -h
# Free up 2x backup size
```

3. **Old Backup Incompatible**:
```bash
# Very old backups may not be compatible
# Create new server instead
# Or use as reference
```

## RCON & Console Issues

### Commands Not Executing

**Symptom**: Commands typed in console don't execute

**Diagnosis**:
```bash
# Check RCON is enabled
curl http://localhost:3001/api/servers/SERVER_ID/status

# Check server is running
ps aux | grep RustDedicated

# Try command via API
curl -X POST http://localhost:3001/api/servers/SERVER_ID/rcon \
  -H "Content-Type: application/json" \
  -d '{"command":"status"}'
```

**Solutions**:

1. **Server Not Running**:
```bash
# Start server first
# Then commands work
```

2. **RCON Not Ready**:
```bash
# Wait 30 seconds after server starts
# RCON takes time to initialize
```

3. **Invalid Command**:
```bash
# Check Rust RCON commands are correct
# say [message]
# kick [player]
# admin add [steamid]
```

### Console Commands Blocked

**Symptom**: "Command blocked" message

**Reason**: Safety feature blocks dangerous commands

**Examples of blocked commands**:
- `system(...)`
- `shutdown`
- `config.reload; quit`
- Path traversal attempts

**Solutions**:
```bash
# Use safe alternatives
# Instead of: admin add ID via console
# Use: API endpoint or manual config

# Check USAGE.md for safe commands
```

## Database Issues

### Database Locked

**Symptom**: Database operations fail with "database is locked"

**Diagnosis**:
```bash
# Check lock files
ls -la /opt/rust-panel-v2/data/

# Find processes accessing database
lsof /opt/rust-panel-v2/data/servers.db
```

**Solutions**:

1. **Clear Lock Files**:
```bash
# Stop services first
sudo systemctl stop rust-panel-backend

# Remove lock files
rm /opt/rust-panel-v2/data/servers.db-wal
rm /opt/rust-panel-v2/data/servers.db-shm

# Restart
sudo systemctl start rust-panel-backend
```

2. **Long Running Transaction**:
```bash
# Check for stuck processes
ps aux | grep node

# Kill if necessary
sudo kill -9 <PID>

# Restart service
sudo systemctl restart rust-panel-backend
```

### Database Corruption

**Symptom**: SQLite errors, can't access servers

**Diagnosis**:
```bash
# Check database integrity
sqlite3 /opt/rust-panel-v2/data/servers.db "PRAGMA integrity_check;"
```

**Solutions**:

1. **Repair Database**:
```bash
# Backup first
cp /opt/rust-panel-v2/data/servers.db /tmp/servers.db.backup

# Vacuum and analyze
sqlite3 /opt/rust-panel-v2/data/servers.db << 'EOF'
PRAGMA integrity_check;
VACUUM;
ANALYZE;
EOF
```

2. **Restore from Backup**:
```bash
# If repair fails
cp /opt/rust-panel-v2/data/servers.db.backup.[datetime] /opt/rust-panel-v2/data/servers.db
```

3. **Recreate Database**:
```bash
# Last resort - loses all data
sudo systemctl stop rust-panel-backend
rm /opt/rust-panel-v2/data/servers.db
sudo systemctl start rust-panel-backend
# Database recreates empty
```

## SteamCMD Issues

### SteamCMD Download Fails

**Symptom**: Server download fails, SteamCMD error

**Diagnosis**:
```bash
# Test SteamCMD
/opt/steamcmd/steamcmd.sh +login anonymous +app_info_update 1 +quit

# Check internet connection
ping -c 1 steamcmd.net

# Check disk space
df -h /
```

**Solutions**:

1. **Network Issues**:
```bash
# Check DNS
nslookup steamcdn-a.akamaihd.net
# or
dig steamcdn-a.akamaihd.net

# Try again later
# Valve servers may be temporarily down
```

2. **Disk Full**:
```bash
# Need ~30GB free for download + extraction
df -h
# Free up space
```

3. **Reinstall SteamCMD**:
```bash
# Remove old installation
rm -rf /opt/steamcmd/*

# Reinstall
curl -sqL "https://steamcdn-a.akamaihd.net/client/installer/steamcmd_linux.tar.gz" | tar xvz -C /opt/steamcmd
chmod +x /opt/steamcmd/steamcmd.sh
```

### SteamCMD Timeout

**Symptom**: Download times out or hangs

**Diagnosis**:
```bash
# Check for hung process
ps aux | grep steamcmd

# Check network
netstat -t | grep ESTAB | wc -l
```

**Solutions**:

1. **Increase Timeout**:
```bash
# In backend code, increase timeout
# From: timeout: 3600000 (1 hour)
# To: timeout: 7200000 (2 hours)
```

2. **Kill Hung Process**:
```bash
# Find PID
ps aux | grep steamcmd | grep -v grep

# Kill it
sudo kill -9 <PID>

# Try download again
```

## System Resource Issues

### Out of Memory

**Symptom**: "Cannot allocate memory" errors

**Solution**:
```bash
# Check memory
free -h

# Kill unnecessary processes
# Increase swap if possible
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Make permanent
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Disk Space Full

**Symptom**: "No space left on device"

**Solution**:
```bash
# Check usage
du -sh /opt/rust-panel-v2/*

# Clean up
# Delete old backups
rm /opt/rust-panel-v2/backups/*.tar.gz

# Clear logs
> /opt/rust-panel-v2/logs/backend.log
> /opt/rust-panel-v2/logs/frontend.log

# Check other directories
du -sh /
```

## Security Issues

### Suspected Breach

**Steps**:
```bash
# Change API keys (if implemented)
# Review access logs
sudo journalctl -u rust-panel-backend | grep -i "access\|auth"

# Check process integrity
ps aux | grep rust-panel

# Verify file checksums
sha256sum /opt/rust-panel-v2/backend/src/*.js
```

## Getting Help

If you can't solve the issue:

1. **Collect Logs**:
```bash
mkdir ~/rust-panel-logs
sudo journalctl -u rust-panel-backend > ~/rust-panel-logs/backend.log
sudo journalctl -u rust-panel-frontend > ~/rust-panel-logs/frontend.log
cp -r /opt/rust-panel-v2/logs ~/rust-panel-logs/
```

2. **System Info**:
```bash
uname -a > ~/rust-panel-logs/system.txt
free -h >> ~/rust-panel-logs/system.txt
df -h >> ~/rust-panel-logs/system.txt
node --version >> ~/rust-panel-logs/system.txt
npm --version >> ~/rust-panel-logs/system.txt
```

3. **Report Issue** with:
- Output of `sudo systemctl status rust-panel-*`
- Last 50 lines of relevant logs
- System info from above
- Steps to reproduce

See FAQ.md and SUPPORT section of main README.
