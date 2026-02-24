# Quick Start - 5 Minute Setup

Get Rust Server Lifecycle Manager v2 running in 5 minutes.

## Prerequisites

- Ubuntu 20.04+ or similar Linux distribution
- 8GB RAM minimum
- 100GB disk space
- Internet connection

## One-Liner Installation

```bash
curl -sL https://raw.githubusercontent.com/your-repo/rust-panel-v2/main/install.sh | bash
```

**Wait 10-15 minutes for installation to complete.**

## Manual Quick Start

### 1. Install Dependencies (2 minutes)

```bash
sudo apt-get update && sudo apt-get install -y curl git nodejs npm
```

### 2. Clone & Setup (1 minute)

```bash
cd /opt
sudo git clone https://github.com/your-repo/rust-panel-v2.git
cd rust-panel-v2
sudo chown -R $USER:$USER .
```

### 3. Install & Build (2 minutes)

```bash
# Backend
cd backend && npm install && cd ..

# Frontend
cd frontend && npm install && npm run build && cd ..
```

### 4. Start Services (instant)

```bash
# Backend
cd backend
npm start &

# Frontend (in new terminal)
cd frontend
npm start
```

## Access the Portal

Open your browser and go to:

```
http://localhost:3000
```

You should see the Rust Panel dashboard.

## Create Your First Server

1. **Click "New Server"** button
2. **Enter Server Name**: `my-first-server`
3. **Configure Settings**:
   - Map Size: 3500
   - Max Players: 100
   - Wipe Cadence: Weekly
4. **Click "Create"**
5. **Start Server**: Click the "Start" button
6. **Wait 2-3 minutes** for server to download and start
7. **Check Status**: Server should show "running" with player count

## Common Tasks

### Start/Stop Server

```bash
# From portal: click Start/Stop buttons
# From CLI:
curl -X POST http://localhost:3001/api/servers/SERVER_ID/start
curl -X POST http://localhost:3001/api/servers/SERVER_ID/stop
```

### View Real-Time Stats

Stats update every 5 seconds:
- **CPU Usage**: Processing percentage
- **RAM Usage**: Memory in MB
- **Player Count**: Current players
- **Uptime**: Server running time

### Create Backup

1. Click server
2. Click "Backups" tab
3. Click "Create Backup"
4. Enter reason (optional)
5. Wait for completion

### Schedule Wipe

1. Click server
2. Click "Settings" tab
3. Set "Wipe Schedule":
   - Weekly: Every Monday
   - Biweekly: Every two weeks
   - Monthly: First day of month
4. Save

## Port Mapping

Servers automatically use ports:
- **First Server**: 28015
- **Second Server**: 28016
- **Range**: 28015-28050 (configurable)

Connect in Rust browser using:
```
YOUR_SERVER_IP:28015
```

## Check Logs

```bash
# Backend logs
tail -f logs/backend.log

# Frontend logs
tail -f logs/frontend.log
```

## Troubleshooting

### Server Won't Start

```bash
# Check backend is running
curl http://localhost:3001/health

# Check SteamCMD
/opt/steamcmd/steamcmd.sh +quit

# Check disk space
df -h
```

### Portal Won't Load

```bash
# Check frontend is running
curl http://localhost:3000

# Check port 3000 is available
lsof -i :3000

# Check for errors
cat logs/frontend.log
```

### Can't Connect to Server

```bash
# Verify port is listening
netstat -tuln | grep 28015

# Check firewall
sudo ufw status

# Allow port if needed
sudo ufw allow 28015/udp
sudo ufw allow 28015/tcp
```

## Next Steps

1. **Read USAGE.md** - Detailed feature guide
2. **Read INSTALL.md** - Full installation with services
3. **Configure Firewall** - Open ports for external access
4. **Set Backups** - Enable automated backups
5. **Monitor Stats** - Set up performance monitoring

## Environment

Default configuration:

```
Frontend:  http://localhost:3000
Backend:   http://localhost:3001
Database:  /opt/rust-panel-v2/data/servers.db
Servers:   /opt/rust-panel-v2/servers
SteamCMD:  /opt/steamcmd
```

Ports: 3000 (frontend), 3001 (backend), 28015-28050 (servers)

## API Quick Reference

```bash
# List servers
curl http://localhost:3001/api/servers

# Create server
curl -X POST http://localhost:3001/api/servers \
  -H "Content-Type: application/json" \
  -d '{"name":"new-server","map_size":3500,"max_players":100}'

# Get server stats
curl http://localhost:3001/api/servers/SERVER_ID/stats

# Execute RCON command
curl -X POST http://localhost:3001/api/servers/SERVER_ID/rcon \
  -H "Content-Type: application/json" \
  -d '{"command":"say Hello World"}'
```

## Tips

- Rust servers need 2-4 GB RAM each
- Download is 15-20GB per server
- First startup takes 5-10 minutes
- Map generation on wipe takes 1-2 minutes
- Backups happen automatically on schedule
- Stats collection has minimal performance impact

## Support

- **Issues**: Check TROUBLESHOOTING.md
- **Questions**: Check FAQ.md
- **Errors**: Review logs with `tail -f logs/*`

**You're ready!** 🎮 Start playing!
