# API Documentation - Rust Server Manager Frontend

## Overview

The frontend communicates with the backend API using the `apiClient` instance, which is a wrapper around Axios configured for REST API calls.

**Base URL**: `process.env.NEXT_PUBLIC_API_URL` (default: `http://localhost:8000`)

---

## API Client

### Location
`lib/api.ts`

### Initialization
```typescript
import { apiClient } from '@/lib/api';

// All methods are async
const response = await apiClient.getServers();
```

### Response Format
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

---

## Server Management

### Get All Servers
```typescript
const response = await apiClient.getServers();
// Returns: ApiResponse<Server[]>
```
**Endpoint**: `GET /servers`

### Get Single Server
```typescript
const response = await apiClient.getServer('server-id');
// Returns: ApiResponse<Server>
```
**Endpoint**: `GET /servers/:id`

### Create Server
```typescript
const response = await apiClient.createServer({
  name: 'My Server',
  description: 'Server description',
  mapSize: 2000,
  seed: '12345',
  lootAmplification: 1.5,
  decayRate: 0.1,
  difficulty: 'Medium',
  maxPlayers: 100,
  wipeSchedule: {
    cadence: 'weekly',
    customDays: undefined
  }
});
// Returns: ApiResponse<Server>
```
**Endpoint**: `POST /servers`

### Delete Server
```typescript
const response = await apiClient.deleteServer('server-id');
// Returns: ApiResponse<void>
```
**Endpoint**: `DELETE /servers/:id`

---

## Server Control

### Start Server
```typescript
const response = await apiClient.startServer('server-id');
// Returns: ApiResponse<Server>
```
**Endpoint**: `POST /servers/:id/start`

### Stop Server
```typescript
const response = await apiClient.stopServer('server-id');
// Returns: ApiResponse<Server>
```
**Endpoint**: `POST /servers/:id/stop`

### Restart Server
```typescript
const response = await apiClient.restartServer('server-id');
// Returns: ApiResponse<Server>
```
**Endpoint**: `POST /servers/:id/restart`

---

## Configuration

### Get Server Configuration
```typescript
const response = await apiClient.getServerConfig('server-id');
// Returns: ApiResponse<ServerConfig>
```
**Endpoint**: `GET /servers/:id/config`

### Update Server Configuration
```typescript
const response = await apiClient.updateServerConfig('server-id', {
  mapSize: 2000,
  seed: '54321',
  lootAmplification: 2,
  decayRate: 0.15,
  difficulty: 'Hard',
  maxPlayers: 150,
  description: 'Updated description'
});
// Returns: ApiResponse<ServerConfig>
```
**Endpoint**: `PUT /servers/:id/config`

**Note**: Partial updates allowed - only include fields you want to change

---

## Monitoring & Statistics

### Get Server Statistics
```typescript
// Get stats for the last 24 hours
const response = await apiClient.getServerStats('server-id', 24);
// Returns: ApiResponse<ServerStats[]>
```
**Endpoint**: `GET /servers/:id/stats?hours=24`

**ServerStats Structure**:
```typescript
interface ServerStats {
  serverId: string;
  cpu: number;        // CPU usage percentage (0-100)
  ram: number;        // RAM usage percentage (0-100)
  fps: number;        // Frames per second
  players: number;    // Current player count
  timestamp: string;  // ISO 8601 timestamp
}
```

---

## Player Management

### Get Connected Players
```typescript
const response = await apiClient.getPlayers('server-id');
// Returns: ApiResponse<Player[]>
```
**Endpoint**: `GET /servers/:id/players`

### Kick Player
```typescript
const response = await apiClient.kickPlayer(
  'server-id',
  'steam-id-123',
  'Optional reason'
);
// Returns: ApiResponse<void>
```
**Endpoint**: `POST /servers/:id/players/:steamId/kick`

### Ban Player
```typescript
const response = await apiClient.banPlayer(
  'server-id',
  'steam-id-123',
  'Optional reason'
);
// Returns: ApiResponse<void>
```
**Endpoint**: `POST /servers/:id/players/:steamId/ban`

---

## Wipe Management

### Get Wipe Schedule
```typescript
const response = await apiClient.getWipeSchedule('server-id');
// Returns: ApiResponse<WipeSchedule>
```
**Endpoint**: `GET /servers/:id/wipe-schedule`

### Update Wipe Schedule
```typescript
const response = await apiClient.updateWipeSchedule('server-id', {
  cadence: 'weekly',
  customDays: undefined  // Only used if cadence is 'custom'
});
// Returns: ApiResponse<WipeSchedule>
```
**Endpoint**: `PUT /servers/:id/wipe-schedule`

### Manual Wipe
```typescript
const response = await apiClient.manualWipe('server-id');
// Returns: ApiResponse<Wipe>
```
**Endpoint**: `POST /servers/:id/wipe`

**Note**: Creates automatic backup before wiping

### Get Wipe History
```typescript
const response = await apiClient.getWipeHistory('server-id');
// Returns: ApiResponse<Wipe[]>
```
**Endpoint**: `GET /servers/:id/wipes`

---

## Backup Management

### Get All Backups
```typescript
const response = await apiClient.getBackups('server-id');
// Returns: ApiResponse<Backup[]>
```
**Endpoint**: `GET /servers/:id/backups`

### Create Backup
```typescript
const response = await apiClient.createBackup('server-id', 'optional-reason');
// Returns: ApiResponse<Backup>
```
**Endpoint**: `POST /servers/:id/backups`

**Reason**: 'manual', 'pre-wipe', or 'auto'

### Restore Backup
```typescript
const response = await apiClient.restoreBackup('server-id', 'backup-id');
// Returns: ApiResponse<void>
```
**Endpoint**: `POST /servers/:id/backups/:backupId/restore`

**Note**: Server will restart during restore

### Delete Backup
```typescript
const response = await apiClient.deleteBackup('server-id', 'backup-id');
// Returns: ApiResponse<void>
```
**Endpoint**: `DELETE /servers/:id/backups/:backupId`

---

## Console / RCON

### Execute Command
```typescript
const response = await apiClient.executeCommand('server-id', 'say Hello');
// Returns: ApiResponse<string>
```
**Endpoint**: `POST /servers/:id/console`

**Body**:
```json
{
  "command": "say Hello World"
}
```

**Response**: Command output as string

---

## Error Handling

### Try-Catch Pattern
```typescript
try {
  const response = await apiClient.getServers();
  if (response.success && response.data) {
    // Use response.data
  } else {
    console.error('API Error:', response.error);
  }
} catch (error) {
  console.error('Network Error:', error);
  // Show error toast
}
```

### Using with Toast Notifications
```typescript
import { useToastStore } from '@/lib/store';

const { addToast } = useToastStore();

try {
  const response = await apiClient.getServers();
  if (response.success) {
    setServers(response.data);
  }
} catch (error) {
  addToast({
    type: 'error',
    message: 'Failed to load servers',
    duration: 3000,
  });
}
```

---

## Usage Examples

### Example 1: Fetch and Display Servers
```typescript
'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { Server } from '@/types';

export function ServerList() {
  const [servers, setServers] = useState<Server[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchServers = async () => {
      try {
        const response = await apiClient.getServers();
        if (response.success && response.data) {
          setServers(response.data);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchServers();
  }, []);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {servers.map((server) => (
        <div key={server.id}>{server.name}</div>
      ))}
    </div>
  );
}
```

### Example 2: Create Server with Form
```typescript
async function handleCreateServer(formData: CreateServerRequest) {
  try {
    const response = await apiClient.createServer(formData);
    if (response.success && response.data) {
      addToast({
        type: 'success',
        message: 'Server created!',
        duration: 3000,
      });
      // Navigate or update list
    }
  } catch (error) {
    addToast({
      type: 'error',
      message: 'Failed to create server',
      duration: 3000,
    });
  }
}
```

### Example 3: Real-time Monitoring
```typescript
useEffect(() => {
  const fetchStats = async () => {
    const response = await apiClient.getServerStats(serverId, 24);
    if (response.success && response.data) {
      setStats(response.data);
    }
  };

  fetchStats();
  // Refresh every 5 minutes
  const interval = setInterval(fetchStats, 5 * 60 * 1000);

  return () => clearInterval(interval);
}, [serverId]);
```

### Example 4: Player Management
```typescript
async function handleKickPlayer(steamId: string, reason?: string) {
  try {
    await apiClient.kickPlayer(serverId, steamId, reason);
    addToast({
      type: 'success',
      message: 'Player kicked',
      duration: 3000,
    });
    // Refresh player list
    fetchPlayers();
  } catch (error) {
    addToast({
      type: 'error',
      message: 'Failed to kick player',
      duration: 3000,
    });
  }
}
```

---

## API Response Structures

### Server
```typescript
interface Server {
  id: string;
  name: string;
  description?: string;
  status: 'running' | 'stopped' | 'creating' | 'error';
  port: number;
  queryPort: number;
  rconPort: number;
  rconPassword: string;
  mapSize: number;
  seed: string;
  players: number;
  maxPlayers: number;
  fps: number;
  uptime: number;
  cpu: number;
  ram: number;
  createdAt: string;
  updatedAt: string;
}
```

### ServerConfig
```typescript
interface ServerConfig {
  mapSize: number;
  seed: string;
  lootAmplification: number;
  decayRate: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  maxPlayers: number;
  description: string;
}
```

### Player
```typescript
interface Player {
  steamId: string;
  name: string;
  level: number;
  health: number;
  x: number;
  y: number;
  z: number;
  connectedAt: string;
}
```

### Backup
```typescript
interface Backup {
  id: string;
  serverId: string;
  size: number;
  createdAt: string;
  reason: 'manual' | 'pre-wipe' | 'auto';
  description?: string;
}
```

### WipeSchedule
```typescript
interface WipeSchedule {
  id: string;
  serverId: string;
  cadence: 'weekly' | 'biweekly' | 'monthly' | 'custom';
  nextWipeDate: string;
  customDays?: number;
}
```

---

## Best Practices

1. **Always check `response.success`** before using `response.data`
2. **Use try-catch** for error handling
3. **Show loading states** during API calls
4. **Display error toasts** when calls fail
5. **Clean up intervals** in useEffect cleanup
6. **Type responses** with TypeScript interfaces
7. **Validate input** before sending to API
8. **Use optional chaining** when accessing nested data

---

## Debugging

### Enable Request/Response Logging
```typescript
// In lib/api.ts, add interceptor
this.client.interceptors.request.use((config) => {
  console.log('Request:', config);
  return config;
});

this.client.interceptors.response.use((response) => {
  console.log('Response:', response);
  return response;
});
```

### Check Network Tab
- Open DevTools → Network tab
- Observe API requests and responses
- Check status codes and response bodies
- Verify headers are correct

---

## Troubleshooting

**"Cannot connect to API"**
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify backend is running
- Check CORS headers on backend

**"401 Unauthorized"**
- Check authentication on backend
- Verify token/session handling

**"500 Server Error"**
- Check backend logs
- Review request payload
- Verify database connectivity

---

## Rate Limiting Considerations

- Dashboard refreshes every 5 seconds (stat calls)
- Charts update every 5 minutes (data aggregation)
- Adjust intervals in components if needed
- Backend should handle concurrent requests

---

## Future Improvements

- WebSocket for real-time updates
- Request/response caching
- Optimistic updates
- Offline support with service workers
- Request queuing and batching

---

For more information, see:
- [README.md](./README.md) - Project overview
- [FEATURES.md](./FEATURES.md) - Feature documentation
- [DEVELOPMENT.md](./DEVELOPMENT.md) - Development guide
