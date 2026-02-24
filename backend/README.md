# Rust Server Lifecycle Manager - Backend v2

A comprehensive backend system for managing multiple Rust dedicated servers with automated lifecycle management, monitoring, backups, and administrative capabilities.

## Features

- **Multi-Server Management**: Create, start, stop, restart, and delete multiple isolated server instances
- **Automated Wipes**: Scheduled server wipes (weekly, biweekly, monthly, or never) with pre-wipe backups
- **Port Management**: Automatic port assignment and conflict detection for multiple servers
- **Backup System**: Pre-wipe backups, manual backups, and restore functionality
- **Monitoring**: Real-time CPU/RAM/player monitoring with 24-hour historical data
- **SteamCMD Integration**: Automatic Rust server binary download and updates
- **RCON Console**: Execute commands, manage players (kick/ban), and monitor server status
- **Server Configuration**: Full customization of server settings (seed, difficulty, loot, decay, etc.)
- **Production-Ready**: TypeScript strict mode, comprehensive error handling, logging, and validation

## Requirements

- Node.js 18+
- npm or yarn
- SteamCMD (auto-installed)
- Linux/Windows/macOS (Windows for RCON requires special setup)
- At least 50GB free space per server instance

## Installation

```bash
# Clone or navigate to project
cd /root/.openclaw/workspace/rust-panel-v2/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

## Configuration

Edit `.env` file with required settings:

```env
# Server settings
NODE_ENV=development
PORT=3000
HOST=0.0.0.0

# Database
DATABASE_PATH=./data/servers.db

# SteamCMD
STEAMCMD_PATH=/opt/steamcmd
RUST_SERVER_VERSION=latest

# Servers
SERVERS_BASE_PATH=/data/rust-servers
PORT_POOL_START=28015
PORT_POOL_END=28050

# Wipe scheduler
WIPE_CHECK_INTERVAL_MS=300000
AUTO_BACKUP_BEFORE_WIPE=true

# Monitoring
MONITORING_INTERVAL_MS=300000
STATS_RETENTION_DAYS=3

# RCON
RCON_TIMEOUT_MS=5000
RCON_MAX_RETRIES=3
```

## Building

```bash
# Build TypeScript to JavaScript
npm run build

# Start production server
npm start

# Development with auto-reload
npm run dev
```

## API Endpoints

### Servers

- `GET /api/servers` - List all servers
- `POST /api/servers` - Create new server
- `GET /api/servers/:id` - Get server details
- `DELETE /api/servers/:id` - Delete server
- `POST /api/servers/:id/start` - Start server
- `POST /api/servers/:id/stop` - Stop server
- `POST /api/servers/:id/restart` - Restart server
- `GET /api/servers/:id/status` - Get server status

### Configuration

- `GET /api/servers/:id/config` - Get server configuration
- `PATCH /api/servers/:id/config` - Update configuration

### Wipes

- `GET /api/servers/:id/wipe-schedule` - Get wipe schedule
- `PATCH /api/servers/:id/wipe-schedule` - Update wipe schedule
- `POST /api/servers/:id/wipe` - Perform manual wipe (requires confirmation)

### Backups

- `GET /api/servers/:id/backups` - List backups
- `POST /api/servers/:id/backup` - Create manual backup
- `POST /api/servers/:id/restore/:backupId` - Restore from backup
- `DELETE /api/servers/:id/backups/:backupId` - Delete backup

### Monitoring

- `GET /api/servers/:id/stats` - Get statistics (with history)
- `GET /api/servers/:id/stats/realtime` - Get real-time stats

### Console/RCON

- `GET /api/servers/:id/console` - Get console info
- `POST /api/servers/:id/console/command` - Execute RCON command
- `GET /api/servers/:id/players` - List connected players
- `POST /api/servers/:id/players/:name/kick` - Kick a player
- `POST /api/servers/:id/players/:name/ban` - Ban a player

### System

- `GET /api/system/steamcmd-status` - Get SteamCMD status
- `GET /api/system/info` - Get system information
- `POST /api/system/update-server-version` - Check for server updates

## Example Usage

### Create a Server

```bash
curl -X POST http://localhost:3000/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "PvP Arena",
    "max_players": 200,
    "difficulty": "hard",
    "map_size": 3500,
    "world_size": 3500,
    "loot_amp": 1.5,
    "decay_rate": 0.5,
    "radiation_scale": 1,
    "wipe_cadence": "weekly"
  }'
```

### Start a Server

```bash
curl -X POST http://localhost:3000/api/servers/SERVER_ID/start
```

### Execute RCON Command

```bash
curl -X POST http://localhost:3000/api/servers/SERVER_ID/console/command \
  -H "Content-Type: application/json" \
  -d '{
    "command": "say Welcome to the server!"
  }'
```

### Create a Backup

```bash
curl -X POST http://localhost:3000/api/servers/SERVER_ID/backup \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Before major update"
  }'
```

## Database Schema

### Servers
- `id`: UUID
- `name`: Server name (unique)
- `port`: Network port (unique)
- `seed`: World seed
- `status`: running/stopped/stopping/starting/error
- `process_id`: PID of server process
- `created_at`: Creation timestamp
- `last_wipe_at`: Last wipe timestamp
- `next_wipe_at`: Next scheduled wipe
- `uptime_seconds`: Total uptime

### ServerConfig
- `id`: UUID
- `server_id`: Reference to server
- `map_size`: Map size in meters
- `loot_amp`: Loot multiplier
- `decay_rate`: Building decay multiplier
- `difficulty`: easy/medium/hard
- `max_players`: Maximum connected players
- `world_size`: Procedural world size
- `radiation_scale`: Radiation multiplier

### WipeSchedule
- `id`: UUID
- `server_id`: Reference to server
- `cadence`: weekly/biweekly/monthly/never
- `last_triggered`: Last wipe time
- `next_trigger`: Next scheduled wipe

### Backups
- `id`: UUID
- `server_id`: Reference to server
- `backup_path`: File system path
- `timestamp`: Backup creation time
- `size_bytes`: Compressed size
- `reason`: Backup reason
- `status`: pending/completed/failed

### ServerStats
- `id`: UUID
- `server_id`: Reference to server
- `cpu_usage`: CPU percentage
- `ram_usage`: RAM in MB
- `player_count`: Connected players
- `uptime`: Server uptime in seconds
- `timestamp`: Sample timestamp

## Architecture

```
src/
├── index.ts                 # Application entry point
├── app.ts                   # Express application
├── db/
│   ├── db.ts               # Database connection & utilities
│   └── schema.ts           # Database schema definitions
├── steamcmd/
│   └── steamcmd-client.ts  # SteamCMD wrapper
├── servers/
│   ├── server-manager.ts   # Server lifecycle management
│   ├── wipe-scheduler.ts   # Automated wipe scheduling
│   ├── backup-manager.ts   # Backup operations
│   ├── port-manager.ts     # Port allocation
│   └── rcon-client.ts      # RCON protocol implementation
├── monitoring/
│   └── stats-collector.ts  # Performance monitoring
├── routes/
│   ├── servers.ts          # Server management endpoints
│   ├── wipes.ts            # Wipe management endpoints
│   ├── backups.ts          # Backup endpoints
│   ├── monitoring.ts       # Statistics endpoints
│   ├── console.ts          # RCON endpoints
│   └── system.ts           # System endpoints
├── middleware/
│   └── error-handler.ts    # Global error handling
└── utils/
    ├── logger.ts           # Winston logging
    ├── errors.ts           # Custom error classes
    └── validation.ts       # Zod validation schemas
```

## Background Services

### Wipe Scheduler
- Runs every 5 minutes (configurable)
- Checks `WipeSchedule` table for triggered wipes
- Creates pre-wipe backup
- Stops server, deletes world files, regenerates map
- Restarts server automatically
- Updates next wipe time

### Stats Collector
- Runs every 5 minutes (configurable)
- Collects CPU, RAM, player count, uptime per server
- Stores in `ServerStats` table
- Maintains rolling 24-hour window
- Automatically cleans up old data

## Error Handling

All errors follow consistent response format:

```json
{
  "error": "Error message",
  "context": {
    "field": "additional context"
  }
}
```

Status codes:
- `200`: Success
- `201`: Created
- `204`: No Content
- `400`: Validation error
- `404`: Not found
- `409`: Conflict (port taken, etc.)
- `500`: Server error
- `507`: Insufficient storage

## Logging

Logs are written to:
- `logs/server.log` - All logs
- `logs/error.log` - Errors only

Log levels: debug, info, warn, error

## Production Deployment

1. Set `NODE_ENV=production`
2. Update JWT secret in `.env`
3. Configure CORS origin
4. Use process manager (pm2, systemd, etc.)
5. Set up log rotation
6. Configure database backups
7. Monitor disk space regularly

## Security Considerations

- Change RCON password in code (should be configurable)
- Use HTTPS in production
- Validate and sanitize all inputs (Zod)
- Implement rate limiting for sensitive endpoints
- Regularly backup database
- Monitor server logs for suspicious activity

## Troubleshooting

### Server won't start
- Check port availability: `netstat -tuln | grep :PORT`
- Verify SteamCMD installation
- Check disk space: `df -h`
- Review logs: `tail -f logs/server.log`

### RCON commands failing
- Verify server is running
- Check RCON password matches server config
- Ensure firewall allows RCON port (port + 1)

### High CPU/RAM usage
- Check for stuck processes: `ps aux | grep RustDedicated`
- Review server player count
- Check for backup/restore operations
- Monitor map generation

## License

Proprietary - Rust Server Lifecycle Manager v2

## Support

For issues, check logs in `logs/` directory and review error messages in API responses.
