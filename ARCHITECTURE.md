# System Architecture - Rust Server Lifecycle Manager v2

Complete technical overview of the system architecture, design decisions, and data flow.

## Table of Contents

1. [High-Level Overview](#high-level-overview)
2. [Component Architecture](#component-architecture)
3. [Technology Stack](#technology-stack)
4. [Data Flow](#data-flow)
5. [Database Design](#database-design)
6. [API Architecture](#api-architecture)
7. [Process Management](#process-management)
8. [Security Architecture](#security-architecture)
9. [Scalability Design](#scalability-design)
10. [Deployment Architecture](#deployment-architecture)

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                          │
│                   (http://localhost:3000)                    │
└────────────────────────────┬────────────────────────────────┘
                             │
                    HTTP/JSON Requests
                             │
┌────────────────────────────▼────────────────────────────────┐
│                 Next.js Frontend                             │
│  (React Components, State Management, UI Logic)             │
└────────────────────────────┬────────────────────────────────┘
                             │
                    REST API Calls
                             │
┌────────────────────────────▼────────────────────────────────┐
│              Node.js Backend API Server                      │
│  (Express, RCON Client, Process Manager, Database Handler)  │
└────────────────────────────┬────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
    Process           Database            File System
    Management         (SQLite)            (Server Files)
        │                    │                    │
        ▼                    ▼                    ▼
    RustDedicated      servers.db          /servers/*/
    Processes        (Game State)      (Server Binaries)
```

## Component Architecture

### 1. Frontend (Next.js + React)

**Purpose**: User interface for managing servers

**Key Features**:
- Server dashboard with real-time stats
- Server creation wizard
- Configuration management UI
- Backup/restore interface
- Console/RCON command execution
- Player management
- Statistics visualization

**Technology**:
- **Framework**: Next.js 16 (React 19)
- **Styling**: Tailwind CSS
- **State**: Zustand
- **Charting**: Recharts
- **HTTP**: Axios

**Directory Structure**:
```
frontend/
├── pages/              # Next.js pages
├── components/         # React components
├── lib/                # Utilities (API, store, helpers)
├── public/             # Static files
├── styles/             # Tailwind styles
└── next.config.ts      # Next.js configuration
```

### 2. Backend API Server (Node.js)

**Purpose**: Core business logic and server management

**Key Features**:
- RESTful API endpoints
- Server lifecycle management
- Process spawning and monitoring
- RCON communication
- Backup orchestration
- Statistics collection
- Database operations

**Technology**:
- **Runtime**: Node.js 18+
- **HTTP**: Express.js (minimal setup)
- **Process Control**: child_process
- **Database**: SQLite3 with sqlite driver
- **Input Validation**: Zod
- **Logging**: Custom logger

**Directory Structure**:
```
backend/
├── src/
│   ├── api/            # API endpoints
│   ├── db/             # Database layer
│   ├── servers/        # Server management
│   ├── steamcmd/       # SteamCMD client
│   ├── rcon/           # RCON communication
│   ├── utils/          # Utilities & helpers
│   └── index.ts        # Entry point
├── tests/              # Test files
├── jest.config.js      # Test configuration
└── package.json        # Dependencies
```

### 3. Database (SQLite)

**Purpose**: Persistent data storage

**Advantages**:
- Single-file database
- No external service needed
- Built-in on most systems
- ACID transactions
- Full-text search capable
- Easy backup

**Location**: `/opt/rust-panel-v2/data/servers.db`

**Tables**:
1. `servers` - Server definitions
2. `server_configs` - Configuration settings
3. `wipe_schedules` - Wipe automation
4. `backups` - Backup metadata
5. `server_stats` - Historical statistics

## Data Flow

### Server Creation Flow

```
1. User fills form in Portal
   ↓
2. Frontend sends POST /api/servers
   ↓
3. Backend validates input (Zod)
   ↓
4. Backend creates database records
   ↓
5. Backend returns server ID
   ↓
6. Frontend redirects to server detail
   ↓
7. User clicks "Start"
   ↓
8. Backend spawns RustDedicated process
   ↓
9. SteamCMD auto-downloads if needed
   ↓
10. Process starts, listens on assigned port
    ↓
11. Stats collection begins
    ↓
12. Server ready for players
```

### Command Execution Flow

```
User types command in Console
   ↓
Frontend sends POST /api/servers/:id/rcon
   ↓
Backend validates command (safety checks)
   ↓
Backend sends via RCON protocol
   ↓
RustDedicated receives command
   ↓
Rust processes command
   ↓
Output returned to RCON client
   ↓
Backend returns to frontend
   ↓
Console displays result
```

### Statistics Collection Flow

```
Stats Collector (runs every 5 seconds)
   ↓
For each running server:
   - Query process CPU/RAM (ps aux)
   - Query RCON for player count
   - Record timestamp
   ↓
Database INSERT into server_stats
   ↓
Frontend polls GET /api/servers/:id/stats
   ↓
Charts update on dashboard
```

## Database Design

### Schema

```sql
servers
├── id (PRIMARY KEY)
├── name (UNIQUE)
├── port (UNIQUE)
├── seed
├── status (running|stopped|starting|stopping|error)
├── process_id
├── created_at
├── last_wipe_at
├── next_wipe_at
└── uptime_seconds

server_configs (1:1 with servers)
├── id (PRIMARY KEY)
├── server_id (FOREIGN KEY, UNIQUE)
├── map_size
├── loot_amp
├── decay_rate
├── difficulty
├── max_players
├── world_size
├── radiation_scale
└── updated_at

wipe_schedules (1:1 with servers)
├── id (PRIMARY KEY)
├── server_id (FOREIGN KEY, UNIQUE)
├── cadence (weekly|biweekly|monthly|never)
├── last_triggered
└── next_trigger

backups (N:1 with servers)
├── id (PRIMARY KEY)
├── server_id (FOREIGN KEY)
├── backup_path
├── timestamp
├── size_bytes
├── reason
└── status (pending|completed|failed)

server_stats (N:1 with servers, indexed by timestamp)
├── id (PRIMARY KEY)
├── server_id (FOREIGN KEY)
├── cpu_usage
├── ram_usage
├── player_count
├── uptime
└── timestamp
```

### Design Decisions

1. **SQLite over PostgreSQL/MySQL**:
   - Single-file storage (easy to backup)
   - No external service required
   - Sufficient for single-instance deployments
   - Can migrate to PostgreSQL later if needed

2. **Cascading Deletes**:
   - Foreign key constraints ensure data integrity
   - Deleting a server cascades to all related data

3. **Denormalization**:
   - Server name duplicated in multiple tables for performance
   - Trade-off: consistency for query speed

4. **Time Series Data**:
   - Stats table allows querying by timestamp
   - Index on (server_id, timestamp) for efficient range queries
   - Can aggregate to different granularities

## API Architecture

### RESTful Design

```
/api/servers
├── GET    /              - List all servers
├── POST   /              - Create server
├── GET    /:id           - Get server details
├── PUT    /:id           - Update config
├── DELETE /:id           - Delete server
├── POST   /:id/start     - Start server
├── POST   /:id/stop      - Stop server
├── POST   /:id/restart   - Restart server
├── POST   /:id/wipe      - Trigger wipe
│
├── /stats
│   ├── GET /:id          - Current stats
│   ├── GET /:id/24h      - 24-hour history
│   └── GET /:id/history  - Full history
│
├── /backups
│   ├── GET /:id          - List backups
│   ├── POST /:id         - Create backup
│   ├── POST /:id/:bid/restore - Restore
│   └── DELETE /:id/:bid  - Delete backup
│
├── /rcon
│   ├── POST /:id         - Execute command
│   └── GET /:id/logs     - Command history
│
└── /players
    ├── GET /:id          - List players
    ├── POST /:id/:pid/kick - Kick player
    ├── POST /:id/:pid/ban - Ban player
    └── POST /:id/:pid/unban - Unban player
```

### Response Format

```json
{
  "success": true,
  "data": { /* response data */ },
  "error": null,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Error Handling

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "SERVER_NOT_FOUND",
    "message": "Server with ID xxx not found",
    "statusCode": 404
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Process Management

### Server Process Lifecycle

```
┌─────────────────────┐
│      STOPPED        │
└──────────┬──────────┘
           │ spawn()
           ▼
┌─────────────────────┐
│      STARTING       │ (wait for RCON ready)
└──────────┬──────────┘
           │ RCON responds
           ▼
┌─────────────────────┐
│      RUNNING        │ (collect stats every 5s)
└──────────┬──────────┘
           │ stop()
           ▼
┌─────────────────────┐
│      STOPPING       │ (graceful shutdown)
└──────────┬──────────┘
           │ process exits
           ▼
┌─────────────────────┐
│      STOPPED        │
└─────────────────────┘
```

### Process Spawning

```typescript
child_process.spawn(RustDedicated, [
  '-batchmode',                    // Run as service
  '+bind 0.0.0.0:28015',          // Listen on port
  '+rcon.ip 127.0.0.1',           // RCON interface
  '+rcon.port 28016',             // RCON port
  '+rcon.password xxxx',          // RCON auth
  '+server.savetime 300',         // Save interval
  '+server.description "My Server"',
  // ... more config
]);
```

### RCON Communication

```
Backend
  │
  ├─► TCP connect to localhost:28016
  │
  ├─► Send: "auth PASSWORD\n"
  │
  ├─◄ Receive: "+1\n" (authenticated)
  │
  ├─► Send: "say Hello everyone\n"
  │
  ├─◄ Receive: "+0\n" (command executed)
  │
  └─► Disconnect
```

## Security Architecture

### Input Validation

All user inputs validated with Zod:
```typescript
createServerSchema = z.object({
  name: z.string().min(1).max(100),
  map_size: z.number().int().min(1000).max(4000),
  // ...
});
```

### SQL Injection Prevention

Parameterized queries throughout:
```typescript
await execute(
  'SELECT * FROM servers WHERE id = ?',
  [userId]  // Safely parameterized
);
```

### Command Injection Prevention

Commands sanitized before execution:
- Dangerous commands blocked
- Path traversal prevented
- Shell escaping applied

### RCON Security

- Password protected
- Local interface only (127.0.0.1)
- Commands validated before sending
- Dangerous operations require confirmation

### Authentication

Current: None (single-user)
Recommended for production:
- API key tokens
- JWT with refresh tokens
- Role-based access control (RBAC)

## Scalability Design

### Single Server

Current architecture handles:
- 5-10 Rust servers on 4-core CPU
- 8GB RAM minimum
- ~1000 players across all servers

### Horizontal Scaling (Future)

To scale to multiple machines:

1. **Database Tier Separation**:
   - Move SQLite to PostgreSQL
   - Run on dedicated database server
   - Multiple backend instances point to same DB

2. **Backend Load Balancing**:
   - Use Nginx or HAProxy
   - Round-robin requests
   - Session management with Redis

3. **Process Management**:
   - Run Rust servers on separate machines
   - Backend only manages, doesn't host
   - SSH to remote machines for spawning

```
Load Balancer (HAProxy)
    │
    ├─► Backend 1 ─────► DB Server
    │
    ├─► Backend 2 ─────► (PostgreSQL)
    │
    └─► Backend 3

Game Servers (separate machines):
    ├─► Game Server 1
    ├─► Game Server 2
    └─► Game Server 3
```

## Deployment Architecture

### Development

```
localhost:3000  (Frontend dev server)
localhost:3001  (Backend dev server)
./data/         (Local SQLite)
./servers/      (Local server files)
```

### Production

```
Nginx (reverse proxy, port 80/443)
  │
  ├─► localhost:3000 (Frontend service)
  └─► localhost:3001 (Backend service)

/opt/rust-panel-v2/
  ├─► backend/       (Backend code)
  ├─► frontend/      (Frontend code)
  ├─► data/          (SQLite database)
  ├─► servers/       (Rust server files)
  ├─► backups/       (Server backups)
  └─► logs/          (Application logs)

systemd services:
  ├─► rust-panel-backend.service
  └─► rust-panel-frontend.service
```

### High Availability (Future)

For HA setup:

```
VIP (Virtual IP)
  │
  ├─► Frontend Load Balancer
  │   ├─► Frontend 1
  │   └─► Frontend 2
  │
  ├─► Backend Load Balancer
  │   ├─► Backend 1
  │   └─► Backend 2
  │
  └─► Database
      └─► PostgreSQL (with replication)
```

## Monitoring & Observability

### Logging

Structured JSON logs:
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "level": "info",
  "service": "backend",
  "message": "Server started",
  "serverId": "uuid",
  "port": 28015,
  "pid": 12345
}
```

### Metrics

Collectible metrics:
- CPU usage (process and system)
- Memory usage
- Active servers count
- Total players online
- API response times
- Database query times
- Error rates

### Health Checks

```bash
GET /health
→ 200 OK if all systems operational
→ 503 if database unavailable
```

## Technology Rationale

| Component | Choice | Why |
|-----------|--------|-----|
| **Language** | TypeScript | Type safety, catches errors early |
| **Runtime** | Node.js | Good for I/O operations, process management |
| **Framework** | Next.js | Full-stack, SSR, API routes together |
| **Database** | SQLite | No external service, single file |
| **UI** | React | Component reusability, large ecosystem |
| **HTTP** | Express | Lightweight, great middleware support |
| **Validation** | Zod | Runtime type validation, great errors |

## Future Improvements

1. **Database**: Migrate to PostgreSQL for clustering
2. **Authentication**: Implement JWT + RBAC
3. **Monitoring**: Add Prometheus metrics
4. **Caching**: Redis for performance
5. **Message Queue**: Bull/RabbitMQ for async operations
6. **WebSockets**: Real-time updates instead of polling
7. **Plugins**: Extensible architecture for custom features

## Diagram: Complete Data Flow

```
User Input
  │
  ▼
┌─────────────────────────┐
│    Frontend (React)     │
│  - Validation          │
│  - UI State            │
│  - Charts              │
└────────────┬────────────┘
             │ HTTP REST
             ▼
┌─────────────────────────┐
│ Backend (Express/Node)  │
│ - API Endpoints        │
│ - Business Logic       │
│ - Validation (Zod)     │
└────────────┬────────────┘
      ┌──────┼──────┐
      │      │      │
      ▼      ▼      ▼
    ┌────┐ ┌────┐ ┌────┐
    │ DB │ │FS  │ │PS  │
    └────┘ └────┘ └────┘
     Data  Files  Procs
     Store

PS = Process Manager (spawn RustDedicated)
FS = File System (server binaries, configs)
DB = SQLite Database (game state, backups, stats)
```

## Version & Support

- **Current Version**: 2.0.0
- **Node.js**: 18.0.0+
- **Database**: SQLite 3.8+
- **Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
