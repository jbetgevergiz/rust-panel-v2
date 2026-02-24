# API Documentation - Rust Server Lifecycle Manager v2

Complete REST API reference for the Rust Server Lifecycle Manager.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Base URL & Authentication](#base-url--authentication)
3. [Response Format](#response-format)
4. [Servers](#servers)
5. [Server Configuration](#server-configuration)
6. [Server Control](#server-control)
7. [Wipe Management](#wipe-management)
8. [Backups](#backups)
9. [Statistics](#statistics)
10. [RCON Console](#rcon-console)
11. [Players](#players)
12. [Error Codes](#error-codes)

## Getting Started

### Prerequisites

- Backend running on default port 3001
- Access to localhost (or remote IP if configured)
- cURL, Postman, or programming language HTTP client

### Quick Test

```bash
# Test API is working
curl http://localhost:3001/api/servers

# Should return:
# {"success": true, "data": [...], "error": null}
```

## Base URL & Authentication

### Base URL

```
http://localhost:3001/api
```

For remote access:
```
http://YOUR_SERVER_IP:3001/api
```

### Authentication

Current version: **No authentication required** (single-user)

For production, implement:
- API Key header: `X-API-Key: your-key`
- Bearer token: `Authorization: Bearer token`
- JWT with refresh tokens

## Response Format

### Success Response

```json
{
  "success": true,
  "data": { /* response data */ },
  "error": null,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "statusCode": 400
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Server retrieved |
| 201 | Created | Server created |
| 204 | No Content | Operation successful, no data |
| 400 | Bad Request | Invalid input |
| 404 | Not Found | Server not found |
| 409 | Conflict | Port already in use |
| 500 | Server Error | Database issue |
| 503 | Service Unavailable | Backend not ready |

## Servers

### List All Servers

```http
GET /servers
```

**Parameters**: None

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1234",
      "name": "main-server",
      "port": 28015,
      "status": "running",
      "process_id": 12345,
      "created_at": "2024-01-10T08:00:00Z",
      "uptime_seconds": 86400
    }
  ]
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers
```

### Get Server Details

```http
GET /servers/:id
```

**Parameters**:
- `id` (path): Server ID (UUID)

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-1234",
    "name": "main-server",
    "port": 28015,
    "seed": 123456789,
    "status": "running",
    "process_id": 12345,
    "created_at": "2024-01-10T08:00:00Z",
    "last_wipe_at": "2024-01-08T00:00:00Z",
    "next_wipe_at": "2024-01-15T00:00:00Z",
    "uptime_seconds": 86400,
    "config": {
      "map_size": 3500,
      "max_players": 100,
      "loot_amp": 1.0,
      "decay_rate": 1.0,
      "difficulty": "medium"
    }
  }
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234
```

### Create Server

```http
POST /servers
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "new-server",
  "map_size": 3500,
  "loot_amp": 1.0,
  "decay_rate": 1.0,
  "seed": 123456789,
  "difficulty": "medium",
  "max_players": 100,
  "world_size": 3500,
  "radiation_scale": 1.0,
  "wipe_cadence": "weekly"
}
```

**Validation**:
- `name`: 1-100 characters, unique
- `map_size`: 1000-4000
- `loot_amp`: 0.1-10
- `decay_rate`: 0-2
- `seed`: Optional integer
- `difficulty`: easy|medium|hard
- `max_players`: 1-500
- `world_size`: 1000-6000
- `radiation_scale`: 0.1-5
- `wipe_cadence`: weekly|biweekly|monthly|never

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "id": "uuid-new",
    "name": "new-server",
    "port": 28016,
    "status": "ready"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "pvp-server",
    "map_size": 3500,
    "max_players": 200,
    "difficulty": "hard"
  }'
```

### Update Server Configuration

```http
PUT /servers/:id
Content-Type: application/json
```

**Request Body** (all fields optional):
```json
{
  "name": "renamed-server",
  "map_size": 4000,
  "max_players": 150,
  "loot_amp": 1.5,
  "decay_rate": 0.8,
  "difficulty": "hard"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-1234",
    "name": "renamed-server",
    "updated_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X PUT http://localhost:3001/api/servers/uuid-1234 \
  -H "Content-Type: application/json" \
  -d '{"max_players": 250}'
```

### Delete Server

```http
DELETE /servers/:id
```

**Query Parameters**:
- `keep_backups` (optional): boolean, keep backup files

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-1234",
    "deleted_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X DELETE http://localhost:3001/api/servers/uuid-1234

# Keep backups
curl -X DELETE 'http://localhost:3001/api/servers/uuid-1234?keep_backups=true'
```

## Server Control

### Start Server

```http
POST /servers/:id/start
```

**Request Body**: None

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-1234",
    "status": "starting",
    "process_id": null
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/start
```

### Stop Server

```http
POST /servers/:id/stop
```

**Query Parameters**:
- `force` (optional): boolean, force kill instead of graceful

**Request Body**: None

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-1234",
    "status": "stopping"
  }
}
```

**Example**:
```bash
# Graceful stop
curl -X POST http://localhost:3001/api/servers/uuid-1234/stop

# Force stop
curl -X POST 'http://localhost:3001/api/servers/uuid-1234/stop?force=true'
```

### Restart Server

```http
POST /servers/:id/restart
```

**Request Body**: None

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-1234",
    "status": "restarting"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/restart
```

## Wipe Management

### Get Wipe Schedule

```http
GET /servers/:id/wipe-schedule
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "schedule-uuid",
    "server_id": "uuid-1234",
    "cadence": "weekly",
    "last_triggered": "2024-01-08T00:00:00Z",
    "next_trigger": "2024-01-15T00:00:00Z"
  }
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234/wipe-schedule
```

### Update Wipe Schedule

```http
PUT /servers/:id/wipe-schedule
Content-Type: application/json
```

**Request Body**:
```json
{
  "cadence": "biweekly"
}
```

**Valid Cadences**:
- `weekly` - Every Monday
- `biweekly` - Every 2 weeks
- `monthly` - 1st of month
- `never` - Manual wipes only

**Response**:
```json
{
  "success": true,
  "data": {
    "cadence": "biweekly",
    "next_trigger": "2024-01-22T00:00:00Z"
  }
}
```

**Example**:
```bash
curl -X PUT http://localhost:3001/api/servers/uuid-1234/wipe-schedule \
  -H "Content-Type: application/json" \
  -d '{"cadence": "monthly"}'
```

### Trigger Wipe

```http
POST /servers/:id/wipe
Content-Type: application/json
```

**Request Body**:
```json
{
  "confirmed": true,
  "reason": "Player request - reset bases"
}
```

**Parameters**:
- `confirmed` (boolean): Must be true to proceed
- `reason` (string, optional): Documentation

**Response**:
```json
{
  "success": true,
  "data": {
    "wipe_id": "wipe-uuid",
    "server_id": "uuid-1234",
    "started_at": "2024-01-15T10:30:00Z",
    "reason": "Player request - reset bases"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/wipe \
  -H "Content-Type: application/json" \
  -d '{
    "confirmed": true,
    "reason": "Scheduled weekly wipe"
  }'
```

## Backups

### List Backups

```http
GET /servers/:id/backups
```

**Query Parameters**:
- `limit` (optional): Max results (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "backup-uuid",
      "server_id": "uuid-1234",
      "backup_path": "/backups/server-1/backup-2024-01-15.tar.gz",
      "timestamp": "2024-01-15T00:00:00Z",
      "size_bytes": 5368709120,
      "reason": "Scheduled pre-wipe",
      "status": "completed"
    }
  ],
  "pagination": {
    "total": 42,
    "limit": 50,
    "offset": 0
  }
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234/backups

# With pagination
curl 'http://localhost:3001/api/servers/uuid-1234/backups?limit=10&offset=0'
```

### Create Backup

```http
POST /servers/:id/backups
Content-Type: application/json
```

**Request Body**:
```json
{
  "reason": "Before major update"
}
```

**Parameters**:
- `reason` (string, optional): Backup purpose

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "backup-new",
    "server_id": "uuid-1234",
    "status": "pending",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/backups \
  -H "Content-Type: application/json" \
  -d '{"reason": "Before update"}'
```

### Restore Backup

```http
POST /servers/:id/backups/:backup_id/restore
Content-Type: application/json
```

**Request Body**:
```json
{
  "confirmed": true
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "backup_id": "backup-uuid",
    "status": "restoring",
    "started_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/backups/backup-uuid/restore \
  -H "Content-Type: application/json" \
  -d '{"confirmed": true}'
```

### Delete Backup

```http
DELETE /servers/:id/backups/:backup_id
```

**Response**:
```json
{
  "success": true,
  "data": {
    "backup_id": "backup-uuid",
    "deleted_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X DELETE http://localhost:3001/api/servers/uuid-1234/backups/backup-uuid
```

## Statistics

### Current Stats

```http
GET /servers/:id/stats
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "stat-uuid",
    "server_id": "uuid-1234",
    "cpu_usage": 45.2,
    "ram_usage": 1024,
    "player_count": 32,
    "uptime": 86400,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234/stats
```

### Historical Stats (24 Hours)

```http
GET /servers/:id/stats/24h
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "timestamp": "2024-01-14T10:30:00Z",
      "cpu_usage": 42.1,
      "ram_usage": 1000,
      "player_count": 28
    }
  ]
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234/stats/24h
```

### Full Stats History

```http
GET /servers/:id/stats/history
```

**Query Parameters**:
- `limit` (optional): Max results (default: 288 for 24 hours at 5s intervals)
- `start_date` (optional): ISO 8601 date
- `end_date` (optional): ISO 8601 date

**Response**: Array of stats objects

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234/stats/history

# Last 7 days
curl 'http://localhost:3001/api/servers/uuid-1234/stats/history?limit=1000'

# Date range
curl 'http://localhost:3001/api/servers/uuid-1234/stats/history?start_date=2024-01-08&end_date=2024-01-15'
```

## RCON Console

### Execute Command

```http
POST /servers/:id/rcon
Content-Type: application/json
```

**Request Body**:
```json
{
  "command": "say Hello everyone!"
}
```

**Parameters**:
- `command` (string): RCON command (max 500 chars)

**Response**:
```json
{
  "success": true,
  "data": {
    "command": "say Hello everyone!",
    "output": "+0",
    "executed_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
# Send announcement
curl -X POST http://localhost:3001/api/servers/uuid-1234/rcon \
  -H "Content-Type: application/json" \
  -d '{"command": "say Server restarting in 5 minutes"}'

# Kick player
curl -X POST http://localhost:3001/api/servers/uuid-1234/rcon \
  -H "Content-Type: application/json" \
  -d '{"command": "kick PlayerName Goodbye"}'

# Get server info
curl -X POST http://localhost:3001/api/servers/uuid-1234/rcon \
  -H "Content-Type: application/json" \
  -d '{"command": "info"}'
```

### Command History

```http
GET /servers/:id/rcon/logs
```

**Query Parameters**:
- `limit` (optional): Max results (default: 50)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "log-uuid",
      "command": "say Hello",
      "output": "+0",
      "executed_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234/rcon/logs
```

## Players

### List Online Players

```http
GET /servers/:id/players
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "player-uuid",
      "name": "PlayerName",
      "steam_id": "76561198123456789",
      "connected_at": "2024-01-15T08:00:00Z",
      "ping": 45
    }
  ]
}
```

**Example**:
```bash
curl http://localhost:3001/api/servers/uuid-1234/players
```

### Kick Player

```http
POST /servers/:id/players/:player_id/kick
Content-Type: application/json
```

**Request Body**:
```json
{
  "reason": "AFK for 30 minutes"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "player_id": "player-uuid",
    "kicked_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/players/player-uuid/kick \
  -H "Content-Type: application/json" \
  -d '{"reason": "Cheating"}'
```

### Ban Player

```http
POST /servers/:id/players/:player_id/ban
Content-Type: application/json
```

**Request Body**:
```json
{
  "reason": "Hacking",
  "duration_days": 30
}
```

**Parameters**:
- `reason` (string): Ban reason
- `duration_days` (number, optional): Days to ban (null = permanent)

**Response**:
```json
{
  "success": true,
  "data": {
    "player_id": "player-uuid",
    "banned_until": "2024-02-14T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/players/player-uuid/ban \
  -H "Content-Type: application/json" \
  -d '{"reason": "Hacking", "duration_days": 30}'
```

### Unban Player

```http
POST /servers/:id/players/:player_id/unban
```

**Response**:
```json
{
  "success": true,
  "data": {
    "player_id": "player-uuid",
    "unbanned_at": "2024-01-15T10:30:00Z"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:3001/api/servers/uuid-1234/players/player-uuid/unban
```

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `SERVER_NOT_FOUND` | 404 | Server ID doesn't exist |
| `INVALID_INPUT` | 400 | Input validation failed |
| `PORT_CONFLICT` | 409 | Port already in use |
| `INSUFFICIENT_RESOURCES` | 409 | No available ports |
| `DATABASE_ERROR` | 500 | Database operation failed |
| `PROCESS_ERROR` | 500 | Server process error |
| `STEAMCMD_ERROR` | 500 | SteamCMD operation failed |
| `RCON_ERROR` | 500 | RCON communication failed |
| `BACKUP_ERROR` | 500 | Backup operation failed |
| `UNAUTHORIZED` | 401 | Authentication failed |
| `FORBIDDEN` | 403 | Access denied |
| `RATE_LIMITED` | 429 | Too many requests |

## Rate Limiting (Future)

Recommended:
- 100 requests per minute per IP
- 10 requests per minute for write operations
- 5 requests per minute for server creation

## Pagination

For list endpoints, response includes:
```json
{
  "pagination": {
    "total": 100,
    "limit": 50,
    "offset": 0,
    "has_more": true
  }
}
```

Navigate with `limit` and `offset` query parameters.

## Webhooks (Future)

Plan to add webhooks for events:
- Server state changes
- Wipe triggered
- Backup completed
- Players joined/left
- Crashes/errors

## SDK Examples

### cURL

```bash
curl -X POST http://localhost:3001/api/servers/uuid/rcon \
  -H "Content-Type: application/json" \
  -d '{"command":"say Test"}'
```

### Python

```python
import requests

response = requests.post(
    'http://localhost:3001/api/servers/uuid/rcon',
    json={'command': 'say Test'}
)
print(response.json())
```

### JavaScript

```javascript
const response = await fetch('http://localhost:3001/api/servers/uuid/rcon', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({command: 'say Test'})
});
const data = await response.json();
console.log(data);
```

### Go

```go
client := &http.Client{}
body := []byte(`{"command":"say Test"}`)
req, _ := http.NewRequest("POST", "http://localhost:3001/api/servers/uuid/rcon", bytes.NewBuffer(body))
req.Header.Set("Content-Type", "application/json")
resp, _ := client.Do(req)
```

## Support

- **Issues**: GitHub Issues
- **Questions**: Check FAQ.md
- **Examples**: See USAGE.md
