# Quick Start Guide - Rust Server Lifecycle Manager v2 Backend

Get up and running in 5 minutes.

## Prerequisites

- Node.js 18+ ([download](https://nodejs.org/))
- 20+ GB free disk space
- Linux, macOS, or Windows

## Installation (5 minutes)

### 1. Install Dependencies

```bash
cd /root/.openclaw/workspace/rust-panel-v2/backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your settings (optional, defaults work fine)
# nano .env
```

### 3. Build TypeScript

```bash
npm run build
```

### 4. Start Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server runs on `http://localhost:3000`

---

## Verify Installation

Test the health endpoint:

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Create Your First Server

```bash
curl -X POST http://localhost:3000/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My First Server",
    "max_players": 100,
    "difficulty": "medium",
    "map_size": 3500,
    "world_size": 3500,
    "wipe_cadence": "weekly"
  }'
```

Response includes your server ID - save it!

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "My First Server",
  "port": 28015,
  "status": "stopped",
  ...
}
```

---

## Common Commands

### Start Your Server

```bash
curl -X POST http://localhost:3000/api/servers/550e8400-e29b-41d4-a716-446655440000/start
```

### Check Server Status

```bash
curl http://localhost:3000/api/servers/550e8400-e29b-41d4-a716-446655440000/status
```

### Get Player List

```bash
curl http://localhost:3000/api/servers/550e8400-e29b-41d4-a716-446655440000/players
```

### Send RCON Command

```bash
curl -X POST http://localhost:3000/api/servers/550e8400-e29b-41d4-a716-446655440000/console/command \
  -H "Content-Type: application/json" \
  -d '{
    "command": "say Welcome!"
  }'
```

### List All Servers

```bash
curl http://localhost:3000/api/servers
```

### Get Stats

```bash
curl http://localhost:3000/api/servers/550e8400-e29b-41d4-a716-446655440000/stats
```

---

## Environment Variables (Optional)

Edit `.env` to customize:

```env
# Port the API runs on
PORT=3000

# Folder where servers are stored
SERVERS_BASE_PATH=/data/rust-servers

# SteamCMD installation path
STEAMCMD_PATH=/opt/steamcmd

# Port range for game servers
PORT_POOL_START=28015
PORT_POOL_END=28050

# Wipe scheduler interval (5 minutes default)
WIPE_CHECK_INTERVAL_MS=300000

# Monitoring interval (5 minutes default)
MONITORING_INTERVAL_MS=300000
```

---

## View Logs

```bash
# Real-time logs
tail -f logs/server.log

# Error logs only
tail -f logs/error.log
```

---

## Database

SQLite database is created automatically at `data/servers.db`

Backup it before major updates:

```bash
cp data/servers.db data/servers.db.backup
```

---

## Using with Docker (Optional)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

Build and run:

```bash
docker build -t rust-server-manager .
docker run -p 3000:3000 -v /data:/data rust-server-manager
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find what's using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>
```

### SteamCMD Won't Install

Ensure you have curl/wget installed:

```bash
# Ubuntu
sudo apt install curl wget

# macOS
brew install curl wget
```

### Database Locked Error

```bash
# Remove stale lock files
rm data/*.db-shm data/*.db-wal
```

### Can't Connect to Server

1. Check if server is running: `npm run dev`
2. Check firewall: `sudo ufw allow 3000`
3. Check logs: `tail -f logs/error.log`

---

## Next Steps

1. Read [API.md](./API.md) for all available endpoints
2. Read [README.md](./README.md) for complete documentation
3. Read [DEPLOYMENT.md](./DEPLOYMENT.md) for production setup
4. Integrate with your frontend application

---

## API Endpoints Cheat Sheet

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/servers` | List all servers |
| POST | `/api/servers` | Create server |
| GET | `/api/servers/:id` | Get server details |
| DELETE | `/api/servers/:id` | Delete server |
| POST | `/api/servers/:id/start` | Start server |
| POST | `/api/servers/:id/stop` | Stop server |
| POST | `/api/servers/:id/restart` | Restart server |
| GET | `/api/servers/:id/status` | Get status |
| GET | `/api/servers/:id/stats` | Get statistics |
| POST | `/api/servers/:id/console/command` | Run RCON command |
| GET | `/api/servers/:id/players` | Get player list |
| GET | `/api/servers/:id/wipe-schedule` | Get wipe schedule |
| POST | `/api/servers/:id/wipe` | Manual wipe |
| GET | `/api/servers/:id/backups` | List backups |
| POST | `/api/servers/:id/backup` | Create backup |
| POST | `/api/servers/:id/restore/:id` | Restore backup |
| GET | `/api/system/info` | System information |

---

## For Help

- Check logs: `tail -f logs/server.log`
- Read API docs: [API.md](./API.md)
- Review code: See `/src` directory
- Check examples: [README.md](./README.md)

---

**Status: ✅ Ready to Use**

You now have a production-ready Rust server management backend!
