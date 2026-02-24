# Usage Guide - Rust Server Lifecycle Manager v2

Complete guide for managing Rust servers with the panel.

## Table of Contents

1. [Dashboard](#dashboard)
2. [Server Management](#server-management)
3. [Configuration](#configuration)
4. [Wipe Scheduling](#wipe-scheduling)
5. [Backups](#backups)
6. [Console & RCON](#console--rcon)
7. [Player Management](#player-management)
8. [Statistics & Monitoring](#statistics--monitoring)
9. [API Usage](#api-usage)
10. [Advanced Topics](#advanced-topics)

## Dashboard

The main dashboard displays:

- **Server Overview**: List of all servers with status
- **Quick Stats**: Total CPU, RAM, players across all servers
- **Server Cards**: Individual server status and actions
- **Recent Activity**: Latest operations and events

### Dashboard Widgets

**Server Card** shows:
- Server name and port
- Status (running/stopped/starting)
- Player count
- CPU/RAM usage
- Last wipe date
- Quick action buttons

**Charts** display:
- 24-hour CPU trend
- 24-hour RAM trend
- 24-hour player trend
- Resource utilization

## Server Management

### Creating a Server

1. **Click "Create New Server"** or **"+ New Server"**
2. **Fill in Details**:
   - **Name**: Unique server identifier
   - **Map Size**: 1000-4000 (higher = more terrain)
   - **Max Players**: 1-500
   - **World Size**: 1000-6000 (larger world)
   - **Loot Amplification**: 0.1-10 (item spawn rate)
   - **Decay Rate**: 0-2 (building decay speed)
   - **Difficulty**: Easy/Medium/Hard
   - **Radiation Scale**: 0.1-5 (radiation intensity)
   - **Seed**: Optional, for map reproducibility
   - **Wipe Cadence**: Weekly/Biweekly/Monthly/Never

3. **Click "Create Server"**
4. **Wait for Download**: SteamCMD downloads server files (~20GB)
5. **Server Ready**: Status changes to "ready"
6. **Start Server**: Click "Start" button

### Starting a Server

```
Click Server → Click "Start" button
Wait 2-3 minutes for startup
Server shows "running" when ready
Players can connect
```

**What happens**:
1. Server executable launches
2. Rust loads configurations
3. World/map generates (first wipe)
4. RCON becomes available
5. Server accepts player connections

### Stopping a Server

```
Click Server → Click "Stop" button
Graceful shutdown (30 second warning)
Players disconnected
Resources released
```

**Options**:
- **Soft Stop**: Graceful shutdown, allow final saves
- **Hard Stop**: Immediate termination
- **Restart**: Stop and immediately start

### Restarting a Server

```
Click Server → Click "⟳ Restart" button
Automatically stops and starts
Maintains configuration
Preserves player progress
```

**Restart takes**:
- 30 seconds shutdown
- 2-3 minutes startup
- Total: ~4 minutes

### Deleting a Server

```
Click Server → Click "⋮" menu → "Delete"
Confirm deletion
Server files removed (optional keep backups)
Database entries cleaned up
```

**Warning**: Deletion is permanent unless you have a backup!

## Configuration

### Server Settings

Access settings by clicking server and opening **"Settings"** tab.

#### Map Configuration

| Setting | Range | Default | Impact |
|---------|-------|---------|--------|
| **Map Size** | 1000-4000 | 3500 | Map terrain size |
| **World Size** | 1000-6000 | 3500 | Explorable area |
| **Seed** | Any integer | Random | Map reproducibility |

#### Gameplay Settings

| Setting | Range | Default | Impact |
|---------|-------|---------|--------|
| **Max Players** | 1-500 | 100 | Concurrent players |
| **Difficulty** | Easy/Medium/Hard | Medium | NPC difficulty |
| **Loot Amp** | 0.1-10 | 1 | Item spawn rate |
| **Decay Rate** | 0-2 | 1 | Building degradation |
| **Radiation Scale** | 0.1-5 | 1 | Radiation intensity |

#### Environment Settings

- **PvP**: Enabled/Disabled
- **PvE**: Enabled/Disabled
- **NPC**: Number of NPCs
- **Airdrops**: Frequency

### Applying Changes

1. **Edit Settings**
2. **Click "Save"**
3. **Choose Action**:
   - **Save Only**: Changes take effect next restart
   - **Save & Restart**: Immediately apply

### Configuration Templates

Pre-configured templates for common setups:

- **PvP Competitive**: High loot, high decay, hard difficulty
- **PvE Casual**: Slower decay, more resources, easy difficulty
- **Roleplay**: Custom naming, custom rules
- **Sandbox**: Creative mode, unlimited resources

## Wipe Scheduling

Wipes reset the Rust world, removing:
- Player bases
- Items
- NPC spawns
- Monuments

### Automatic Wipes

Set automatic wipe schedule:

1. **Open Settings**
2. **Wipe Schedule** section
3. **Select Cadence**:
   - **Weekly**: Every Monday 1:00 AM UTC
   - **Biweekly**: Every other Monday
   - **Monthly**: 1st of each month
   - **Never**: Manual wipes only

4. **Set Time** (optional)
5. **Save**

### Manual Wipes

Trigger a wipe immediately:

1. **Click Server**
2. **Click "⋮" menu**
3. **Select "Wipe Server"**
4. **Confirm** (requires confirmation)
5. **Optional Reason**: Document why wipe occurred
6. **Wipe Starts**: Map regenerates

### Wipe Timeline

- **Announcement**: "Server wipe in 5 minutes"
- **10 Seconds**: Final countdown
- **T+0**: World resets
- **T+30s**: Monuments available
- **T+2min**: Players can spawn/build

## Backups

### Automatic Backups

Backups happen automatically:
- On scheduled wipes (pre-wipe backup)
- Daily at configured time
- Before major updates

### Manual Backups

Create a backup immediately:

1. **Click Server**
2. **Click "Backups" tab**
3. **Click "Create Backup"**
4. **Enter Reason** (e.g., "Before update")
5. **Click "Create"**
6. **Wait for completion**

**Backup time**: 
- Small server (~2GB): 5-10 seconds
- Medium server (~5GB): 30-60 seconds
- Large server (~10GB): 1-2 minutes

### Backup Management

**View Backups**:
1. Click server
2. Click "Backups" tab
3. See all backups with:
   - Creation timestamp
   - Size
   - Reason
   - Status (pending/completed/failed)

**Download Backup**:
```
Click backup → "Download" button
Save .tar.gz to local machine
Can be extracted locally
```

**Restore Backup**:
```
Click backup → "Restore" button
Confirm (will overwrite current world)
Server stops and restores
Server restarts automatically
```

**Delete Backup**:
```
Click backup → "Delete" button
Freed up storage space
Cannot be recovered (keep local copies)
```

### Backup Storage

Default location: `/opt/rust-panel-v2/backups`

Structure:
```
/backups/
├── server-1/
│   ├── 2024-01-15_backup_1234.tar.gz
│   └── 2024-01-14_backup_5678.tar.gz
└── server-2/
    └── 2024-01-15_backup_9012.tar.gz
```

## Console & RCON

### RCON Access

Execute Rust commands via RCON console:

1. **Click Server**
2. **Click "Console" tab**
3. **Command input** appears
4. **Type command** and press Enter

### Common RCON Commands

**Announcements**:
```
say Server restarting in 5 minutes
announce [Global notification]
```

**Player Management**:
```
kick [PlayerName] [Reason]
ban [PlayerID]
unban [PlayerID]
```

**Server Management**:
```
save
quit
admin add [PlayerID]
admin remove [PlayerID]
```

**Information**:
```
info
status
players
version
```

### Command Safety

The system prevents dangerous commands:
- System-level commands blocked
- Path traversal prevented
- Command injection sanitized
- Dangerous RCON blocked

## Player Management

### View Online Players

1. **Click Server**
2. **Click "Players" tab**
3. See list of connected players:
   - Player name
   - User ID
   - Connection duration
   - Ping
   - Status

### Kick Player

```
Right-click player → "Kick"
Or: Click "⋮" menu → "Kick"
Reason: Optional
Player disconnected immediately
```

### Ban Player

```
Right-click player → "Ban"
Or: Click "⋮" menu → "Ban"
Reason: Required
Ban persists across restarts
```

### Unban Player

```
Unban tab → Find player
Click "Unban"
Player can reconnect
```

### Whitelist Management

**Add to Whitelist**:
```
Click server → "Security" tab
Click "Add to Whitelist"
Enter Player ID
Save
```

**Remove from Whitelist**:
```
Click player in whitelist
Click "Remove"
Save
```

## Statistics & Monitoring

### Real-Time Stats

Updated every 5 seconds:

**Server Stats**:
- **CPU Usage**: % of available CPU
- **RAM Usage**: MB used
- **Player Count**: Current/Max players
- **Uptime**: Time since startup
- **FPS**: Server frame rate (if available)

**Player Stats**:
- **Total Connected**: Count of players
- **Peak**: Highest concurrent
- **Average Session**: Mean playtime
- **Total Playtime**: Aggregate hours

### Historical Data

View trends over time:
- **24-Hour Charts**: Recent activity
- **7-Day Charts**: Weekly patterns
- **30-Day Charts**: Monthly trends
- **Export Data**: CSV format

### Performance Monitoring

**Check CPU**:
```
High CPU? Check:
- Player count (spawning lag?)
- Weather effects (storms use CPU)
- Entity count (items/buildings)
```

**Check RAM**:
```
High RAM? Check:
- Player count (each ~50-100MB)
- Max players setting
- Plugin memory leaks
```

### Setting Alerts

Configure alerts for:
- High CPU (> 80%)
- High memory (> 90%)
- Server down
- High player count
- Crashed/no response

## API Usage

### Authentication

Current version: No authentication required (single-user)

Production deployment recommendations:
- Implement JWT tokens
- Add API key authentication
- Use HTTPS/TLS

### API Endpoints

**Base URL**: `http://localhost:3001/api`

#### Servers

```
GET    /servers              - List all servers
POST   /servers              - Create server
GET    /servers/:id          - Get server details
PUT    /servers/:id          - Update server config
DELETE /servers/:id          - Delete server
POST   /servers/:id/start    - Start server
POST   /servers/:id/stop     - Stop server
POST   /servers/:id/restart  - Restart server
POST   /servers/:id/wipe     - Trigger wipe
```

#### Statistics

```
GET    /servers/:id/stats    - Current stats
GET    /servers/:id/stats/history - Historical stats
GET    /servers/:id/stats/24h - Last 24 hours
```

#### Backups

```
GET    /servers/:id/backups  - List backups
POST   /servers/:id/backups  - Create backup
POST   /servers/:id/backups/:bid/restore - Restore backup
DELETE /servers/:id/backups/:bid - Delete backup
```

#### Console

```
POST   /servers/:id/rcon     - Execute RCON command
GET    /servers/:id/rcon/logs - Get recent commands
```

#### Players

```
GET    /servers/:id/players  - List online players
POST   /servers/:id/players/:pid/kick - Kick player
POST   /servers/:id/players/:pid/ban - Ban player
POST   /servers/:id/players/:pid/unban - Unban player
```

### Example Requests

**List Servers**:
```bash
curl -s http://localhost:3001/api/servers | jq .
```

**Create Server**:
```bash
curl -X POST http://localhost:3001/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-server",
    "map_size": 3500,
    "max_players": 100,
    "wipe_cadence": "weekly"
  }'
```

**Execute Command**:
```bash
curl -X POST http://localhost:3001/api/servers/SERVER_ID/rcon \
  -H "Content-Type: application/json" \
  -d '{"command": "say Hello everyone"}'
```

## Advanced Topics

### Performance Tuning

**For High Player Count**:
1. Increase max players setting
2. Monitor RAM usage
3. Adjust refresh rate of stats
4. Consider multiple smaller servers

**For Low CPU Usage**:
1. Increase world size
2. Enable more NPCs
3. Increase weather effects
4. Add custom plugins (if supported)

### Multi-Server Management

Manage multiple servers:
1. Create servers for different purposes
2. Tag servers (PvP, PvE, Event, Dev)
3. Use filters in dashboard
4. Set up automated schedules per server
5. Monitor resource allocation

### Data Export

Export server data:
```bash
# Export statistics to CSV
curl http://localhost:3001/api/servers/:id/stats/history?format=csv > stats.csv

# Backup database
cp /opt/rust-panel-v2/data/servers.db servers.db.backup

# Export player list
curl http://localhost:3001/api/servers/:id/players?format=csv > players.csv
```

### Custom Configurations

Save custom presets:
1. Configure server as desired
2. Click "Save as Template"
3. Name the template
4. Reuse for future servers

### Scheduled Tasks

Set up scheduled operations:
- **Daily**: Backups, restarts
- **Weekly**: Full wipe, cleanup
- **Monthly**: Database maintenance, updates

**Configure in**:
Dashboard → Settings → Scheduling

### Monitoring Integration

Integrate with external monitoring:
- **Prometheus**: Metrics export endpoint
- **InfluxDB**: Time-series data push
- **Grafana**: Dashboard visualization
- **Webhooks**: Event notifications

## Tips & Tricks

1. **Name Servers Clearly**: Use descriptive names (pvp-1, event-server, dev-test)
2. **Document Changes**: Use backup reasons to document history
3. **Regular Backups**: Create backups before major changes
4. **Monitor Trends**: Check weekly CPU/RAM trends
5. **Automate Wipes**: Set automatic wipes, no manual intervention needed
6. **Test Updates**: Use dev server before applying to production
7. **Track Events**: Log bans, kicks, and major changes
8. **Scale Gradually**: Start with 1-2 servers, add as needed

## Keyboard Shortcuts

In console/command inputs:
- **Ctrl+C**: Cancel command
- **Ctrl+A**: Select all
- **Up Arrow**: Previous command
- **Down Arrow**: Next command
- **Tab**: Command autocomplete

## Troubleshooting

See TROUBLESHOOTING.md for:
- Server won't start
- Commands not executing
- Backup failures
- Performance issues
- Connection problems

## Support

Questions? Check:
- FAQ.md - Common questions
- API.md - API documentation
- TROUBLESHOOTING.md - Problem solving
- GitHub Issues - Report bugs
