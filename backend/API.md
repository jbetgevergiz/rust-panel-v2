# API Documentation - Rust Server Lifecycle Manager

## Base URL

```
http://localhost:3000/api
```

## Response Format

All endpoints return JSON responses. Success responses include the requested data, while errors follow this format:

```json
{
  "error": "Error message",
  "context": {
    "field": "additional information"
  }
}
```

## Status Codes

- `200 OK` - Successful GET/PATCH request
- `201 Created` - Successful POST request (resource created)
- `204 No Content` - Successful DELETE/POST request (no response body)
- `400 Bad Request` - Validation error
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., port already in use)
- `500 Internal Server Error` - Server error
- `507 Insufficient Storage` - Not enough disk space

## Authentication

Currently, endpoints are not authenticated. Add JWT middleware as needed.

---

## Servers

### List All Servers

```http
GET /servers
```

**Response (200):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "PvP Arena",
    "port": 28015,
    "seed": 1234567890,
    "status": "running",
    "process_id": 12345,
    "created_at": "2024-01-15T10:30:00Z",
    "last_wipe_at": "2024-01-08T18:00:00Z",
    "next_wipe_at": "2024-01-22T18:00:00Z",
    "uptime_seconds": 604800,
    "config": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "server_id": "550e8400-e29b-41d4-a716-446655440000",
      "map_size": 3500,
      "loot_amp": 1.5,
      "decay_rate": 0.5,
      "difficulty": "hard",
      "max_players": 200,
      "world_size": 3500,
      "radiation_scale": 1,
      "updated_at": "2024-01-15T10:30:00Z"
    }
  }
]
```

### Create Server

```http
POST /servers
Content-Type: application/json

{
  "name": "PvP Arena",
  "max_players": 200,
  "difficulty": "hard",
  "map_size": 3500,
  "world_size": 3500,
  "loot_amp": 1.5,
  "decay_rate": 0.5,
  "radiation_scale": 1,
  "seed": 1234567890,
  "wipe_cadence": "weekly"
}
```

**Parameters:**
- `name` (string, required) - Server name (1-100 chars, unique)
- `max_players` (number) - Maximum players (default: 100)
- `difficulty` (string) - easy/medium/hard (default: medium)
- `map_size` (number) - Map size in meters (default: 3500)
- `world_size` (number) - World size (default: 3500)
- `loot_amp` (number) - Loot multiplier 0.1-10 (default: 1)
- `decay_rate` (number) - Decay multiplier 0-2 (default: 1)
- `radiation_scale` (number) - Radiation multiplier 0.1-5 (default: 1)
- `seed` (number, optional) - World seed (auto-generated if not provided)
- `wipe_cadence` (string) - weekly/biweekly/monthly/never (default: weekly)

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "PvP Arena",
  "port": 28015,
  "seed": 1234567890,
  "status": "stopped",
  "process_id": null,
  "created_at": "2024-01-15T10:30:00Z",
  "last_wipe_at": null,
  "next_wipe_at": "2024-01-22T18:00:00Z",
  "uptime_seconds": 0,
  "config": { ... }
}
```

### Get Server Details

```http
GET /servers/{id}
```

**Parameters:**
- `id` (string) - Server UUID

**Response (200):** Same as create response

### Delete Server

```http
DELETE /servers/{id}
```

**Parameters:**
- `id` (string) - Server UUID

**Response (204):** No content

### Start Server

```http
POST /servers/{id}/start
```

**Parameters:**
- `id` (string) - Server UUID

**Response (200):**
```json
{
  "pid": 12345,
  "port": 28015
}
```

### Stop Server

```http
POST /servers/{id}/stop
```

**Parameters:**
- `id` (string) - Server UUID

**Response (204):** No content

### Restart Server

```http
POST /servers/{id}/restart
```

**Parameters:**
- `id` (string) - Server UUID

**Response (200):**
```json
{
  "pid": 12345,
  "port": 28015
}
```

### Get Server Status

```http
GET /servers/{id}/status
```

**Parameters:**
- `id` (string) - Server UUID

**Response (200):**
```json
{
  "status": "running",
  "pid": 12345,
  "port": 28015,
  "uptime": 604800,
  "playerCount": 45
}
```

---

## Configuration

### Get Server Configuration

```http
GET /servers/{id}/config
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "server_id": "550e8400-e29b-41d4-a716-446655440000",
  "map_size": 3500,
  "loot_amp": 1.5,
  "decay_rate": 0.5,
  "difficulty": "hard",
  "max_players": 200,
  "world_size": 3500,
  "radiation_scale": 1,
  "updated_at": "2024-01-15T10:30:00Z"
}
```

### Update Server Configuration

```http
PATCH /servers/{id}/config
Content-Type: application/json

{
  "max_players": 250,
  "loot_amp": 2,
  "decay_rate": 0.75
}
```

**Parameters:** (all optional)
- `map_size` (number)
- `loot_amp` (number)
- `decay_rate` (number)
- `difficulty` (string)
- `max_players` (number)
- `world_size` (number)
- `radiation_scale` (number)

**Response (200):** Updated config object

---

## Wipe Management

### Get Wipe Schedule

```http
GET /servers/{id}/wipe-schedule
```

**Response (200):**
```json
{
  "cadence": "weekly",
  "lastTriggered": "2024-01-08T18:00:00Z",
  "nextTrigger": "2024-01-22T18:00:00Z"
}
```

### Update Wipe Schedule

```http
PATCH /servers/{id}/wipe-schedule
Content-Type: application/json

{
  "cadence": "biweekly"
}
```

**Parameters:**
- `cadence` (string, required) - weekly/biweekly/monthly/never

**Response (200):** Updated schedule object

### Manual Wipe

```http
POST /servers/{id}/wipe
Content-Type: application/json

{
  "confirmed": true,
  "reason": "Scheduled maintenance"
}
```

**Parameters:**
- `confirmed` (boolean, required) - Must be true
- `reason` (string, optional) - Reason for wipe

**Response (200):**
```json
{
  "wipeTime": "2024-01-15T10:35:00Z",
  "nextWipe": "2024-01-22T18:00:00Z",
  "backupCreated": true
}
```

---

## Backups

### List Backups

```http
GET /servers/{id}/backups
```

**Response (200):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "server_id": "550e8400-e29b-41d4-a716-446655440000",
    "backup_path": "/data/rust-servers/backups/...",
    "timestamp": "2024-01-15T10:30:00Z",
    "size_bytes": 2147483648,
    "reason": "Pre-wipe backup",
    "status": "completed"
  }
]
```

### Create Manual Backup

```http
POST /servers/{id}/backup
Content-Type: application/json

{
  "reason": "Before major update"
}
```

**Parameters:**
- `reason` (string, optional)

**Response (201):** Backup object

### Restore from Backup

```http
POST /servers/{id}/restore/{backupId}
```

**Parameters:**
- `id` (string) - Server UUID
- `backupId` (string) - Backup UUID

**Response (200):**
```json
{
  "message": "Backup restored successfully"
}
```

### Delete Backup

```http
DELETE /servers/{id}/backups/{backupId}
```

**Response (204):** No content

---

## Monitoring

### Get Statistics

```http
GET /servers/{id}/stats?hours=24
```

**Query Parameters:**
- `hours` (number, optional) - Historical data window in hours (default: 24)

**Response (200):**
```json
{
  "summary": {
    "avgCpuUsage": 25.5,
    "avgRamUsage": 512.3,
    "maxPlayerCount": 128,
    "sampleCount": 288
  },
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "server_id": "550e8400-e29b-41d4-a716-446655440000",
      "cpu_usage": 28.5,
      "ram_usage": 520.1,
      "player_count": 95,
      "uptime": 604800,
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Get Real-time Statistics

```http
GET /servers/{id}/stats/realtime
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "server_id": "550e8400-e29b-41d4-a716-446655440000",
  "cpu_usage": 28.5,
  "ram_usage": 520.1,
  "player_count": 95,
  "uptime": 604800,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Response (204):** No stats available

---

## Console / RCON

### Get Console Info

```http
GET /servers/{id}/console
```

**Response (200):**
```json
{
  "serverId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "running",
  "message": "Use POST to execute commands"
}
```

### Execute RCON Command

```http
POST /servers/{id}/console/command
Content-Type: application/json

{
  "command": "say Welcome to the server!"
}
```

**Parameters:**
- `command` (string, required) - RCON command to execute

**Response (200):**
```json
{
  "command": "say Welcome to the server!",
  "response": "Command executed"
}
```

### Get Players

```http
GET /servers/{id}/players
```

**Response (200):**
```json
{
  "serverId": "550e8400-e29b-41d4-a716-446655440000",
  "playerCount": 45,
  "players": [
    {
      "name": "PlayerName1"
    },
    {
      "name": "PlayerName2"
    }
  ]
}
```

**Response (400):** Server not running

### Kick Player

```http
POST /servers/{id}/players/{name}/kick
Content-Type: application/json

{
  "reason": "Griefing"
}
```

**Parameters:**
- `id` (string) - Server UUID
- `name` (string) - Player name
- `reason` (string, optional)

**Response (200):**
```json
{
  "action": "kick",
  "player": "PlayerName",
  "reason": "Griefing"
}
```

### Ban Player

```http
POST /servers/{id}/players/{name}/ban
Content-Type: application/json

{
  "reason": "Hacking"
}
```

**Response (200):**
```json
{
  "action": "ban",
  "player": "PlayerName",
  "reason": "Hacking"
}
```

---

## System

### Get SteamCMD Status

```http
GET /system/steamcmd-status
```

**Response (200):**
```json
{
  "installed": true,
  "path": "/opt/steamcmd",
  "version": {
    "version": "SteamCMD installed",
    "buildId": "1705339800",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

### Get System Information

```http
GET /system/info
```

**Response (200):**
```json
{
  "steamcmd": { ... },
  "servers": {
    "total": 5,
    "running": 3
  },
  "nodeVersion": "v18.19.0",
  "platform": "linux",
  "uptime": 604800
}
```

### Check for Server Updates

```http
POST /system/update-server-version
```

**Response (200):**
```json
{
  "message": "Update check completed",
  "updates": [
    {
      "serverId": "550e8400-e29b-41d4-a716-446655440000",
      "success": true,
      "version": {
        "version": "latest",
        "buildId": "1705339800",
        "timestamp": "2024-01-15T10:30:00Z"
      }
    },
    {
      "serverId": "550e8400-e29b-41d4-a716-446655440001",
      "success": false,
      "error": "Failed to connect to Steam"
    }
  ]
}
```

---

## Health Check

### Health Endpoint

```http
GET /health
```

**Response (200):**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Error Examples

### Validation Error

```json
{
  "error": "Validation failed",
  "context": {
    "errors": [
      {
        "code": "too_small",
        "message": "String must contain at least 1 character(s)",
        "path": ["name"]
      }
    ]
  }
}
```

### Not Found Error

```json
{
  "error": "Server with id 550e8400-e29b-41d4-a716-446655440000 not found"
}
```

### Conflict Error

```json
{
  "error": "Port already assigned to another server",
  "context": {
    "port": 28015
  }
}
```

### Insufficient Resources Error

```json
{
  "error": "No available ports in range 28015-28050",
  "context": {
    "portStart": 28015,
    "portEnd": 28050
  }
}
```

---

## Rate Limiting

Currently not implemented. Recommended for production:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705339800
```

## Pagination

Not currently implemented. All list endpoints return complete results.

## Webhooks

Not currently implemented. Consider adding for event notifications (wipe complete, server crashed, etc.).
