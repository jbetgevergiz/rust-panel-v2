# Features Documentation - Rust Server Lifecycle Manager v2

## 📊 Dashboard

**Location**: `/app/page.tsx`

### Overview
- Quick stats showing total servers, running count, stopped count, and total players online
- Grid of all servers with status, player count, CPU/RAM usage
- Create Server button (prominent, always visible)
- Real-time updates every 5 seconds

### Components Used
- StatCard (for quick stats)
- ServerCard (for each server)
- Link to create server wizard

### Data Fetched
- List of all servers with current stats
- Auto-refresh interval: 5 seconds
- Fallback UI for empty state

## 🖥️ Server List

**Location**: `/app/servers/page.tsx`

### Features
- Filter by status (All, Running, Stopped)
- Server cards with quick actions
- Create new server button
- Empty state when no servers

### Server Card Actions
- View detailed server dashboard
- Start/Stop server (with confirmation)
- Restart server (for running servers)
- Manual backup

### Display Information
- Server name and description
- Status badge (color-coded)
- Player count and max capacity
- CPU/RAM usage bars with percentages
- Port information

## ✨ Create Server Wizard

**Location**: `/app/servers/create/page.tsx`

### 5-Step Process

#### Step 1: Basic Information
- Server name (3-64 characters, required)
- Server description (optional)
- Form validation on next button

#### Step 2: World Settings
- Map size selection (1000, 2000, 3000, 4000)
- Seed options:
  - Auto-generate (random seed)
  - Manual seed input
- Current seed display when auto-generating

#### Step 3: Game Settings
- Loot amplification slider (0.1x - 10x)
- Decay rate slider (0% - 100%)
- Difficulty selector (Easy, Medium, Hard)
- Max players number input (1-300)

#### Step 4: Wipe Schedule
- Cadence selector:
  - Weekly (7 days)
  - Bi-weekly (14 days)
  - Monthly (30 days)
  - Custom (user-defined days)
- Custom days input (when custom selected)
- Auto-backup information

#### Step 5: Review & Create
- Summary of all settings
- Creation process information
- Confirmation button
- Server creation via API

### Features
- Progress bar showing current step
- Form validation at each step
- Error messages for invalid inputs
- Back button to previous step
- Success toast and redirect to dashboard after creation
- Loading state during creation

## 🎮 Server Dashboard

**Location**: `/app/servers/[id]/page.tsx`

### Server Header
- Server name
- Server description
- Status badge (running/stopped/creating/error)
- Last updated timestamp

### Quick Actions
- Start/Stop/Restart buttons (context-sensitive)
- Wipe Server button (red, prominent)
- Backup button (non-destructive)
- Quick links to Console, Players, Config

### Real-time Statistics (Left Column)
- CPU Usage (%)
- RAM Usage (%)
- FPS (frames per second)
- Uptime (formatted as hours/days)

### Performance Charts (Center Column)
- 24-hour history chart showing:
  - CPU usage over time
  - RAM usage over time
  - Player count over time
- Uses Recharts for visualization
- Updates every 5 minutes

### Navigation Cards (Below)
- Wipe Schedule management
- Backup management
- Configuration editor

### Auto-refresh
- Server stats: 5 seconds
- Performance charts: 5 minutes
- Automatic cleanup on unmount

## 💻 Server Console (RCON)

**Location**: `/app/servers/[id]/console.tsx`

### Features
- Live RCON command execution
- Command history (navigate with arrow keys)
- Auto-scrolling to latest commands
- Timestamp for each command
- Color-coded output:
  - Commands in orange
  - Output in gray
  - Errors in red
  - Info in blue

### Command History
- Up/Down arrow keys to navigate
- History persists in session
- Clear all button (clears display, not history)

### Common Commands Panel
- Quick access buttons:
  - `say Hello World`
  - `status`
  - `players`
  - `server.wipe`
  - `save`

### Error Handling
- Failed command notifications
- Error messages displayed in red
- Connection error alerts

## 👥 Player Management

**Location**: `/app/servers/[id]/players.tsx`

### Player List
- Table showing all connected players
- Player name
- Steam ID (copyable format)
- Level
- Health bar (visual representation)
- Connection time

### Player Actions
- **Kick Player**: Temporary removal with optional reason
- **Ban Player**: Permanent ban with optional reason

### Confirmation Modal
- Shows player name and action type
- Optional reason input field
- Dangerous action styling for bans
- Loading state during action

### Auto-refresh
- Player list updates every 5 seconds
- Real-time player count changes

## ⚙️ Server Configuration

**Location**: `/app/servers/[id]/config.tsx`

### World Settings Section
- Map Size selector (1000, 2000, 3000, 4000)
- Map Seed input (with auto-regeneration option)

### Game Settings Section
- **Loot Amplification**: Slider (0.1x - 10x)
- **Decay Rate**: Slider (0% - 100%)
- **Difficulty**: Dropdown (Easy, Medium, Hard)
- **Max Players**: Number input (1-300)

### Description Section
- Text area for server description
- Shown in server browser

### Features
- Real-time change detection
- "Reset" button to discard changes
- "Save Configuration" button
- Save button disabled when no changes
- Warning about restart requirements
- Error handling with toast notifications
- Loading state during save

### Notes
- Some settings require server restart
- Map size/seed changes trigger map regeneration
- Player data preserved during config changes

## 💥 Wipe Management

**Location**: `/app/servers/[id]/wipe.tsx`

### Current Wipe Schedule
- Display cadence (weekly, bi-weekly, monthly, custom)
- Next wipe date/time
- Dropdown to change cadence
- Custom days input (when custom selected)
- Save schedule button

### Manual Wipe
- Red "Wipe Server Now" button
- Confirmation modal showing:
  - Automatic backup creation
  - Server restart
  - World regeneration
  - Cannot be undone warning
- Loading state during wipe

### Wipe History
- Table of last 10 wipes
- Timestamp for each wipe
- Reason (manual, scheduled)
- Map seed used
- Sorted by most recent first

### Auto-backup Feature
- Automatic backup before each wipe
- User is informed of this
- Backups retrievable in Backups section

### Notifications
- Toast notification when schedule changes
- Toast notification when wipe completes
- Error handling with error toasts

## 📦 Backup Management

**Location**: `/app/servers/[id]/backups.tsx`

### Create Backup
- "Create Backup Now" button
- Non-destructive action (blue)
- Instant backup creation
- Toast notification on success

### Backup List
- Sorted by most recent first
- For each backup shows:
  - Type emoji (💾 manual, 💥 pre-wipe, ⏰ auto)
  - Backup reason
  - Optional description
  - File size (formatted)
  - Creation timestamp

### Backup Actions
- **Restore**: 
  - Confirmation modal with warnings
  - Server restart required
  - Data replacement confirmation
  - Loading state
- **Delete**:
  - Confirmation modal
  - Shows backup size
  - Irreversible warning
  - Loading state

### Storage Information
- Total backup size calculation
- Display in human-readable format (KB, MB, GB)

### Empty State
- Message when no backups exist
- Encourages creating first backup

## 🔔 Notifications (Toast)

### Types
- **Success**: Green background, checkmark
- **Error**: Red background, X mark
- **Warning**: Yellow background, exclamation
- **Info**: Blue background, info icon

### Features
- Auto-dismiss after 3-5 seconds (configurable)
- Manual close button
- Multiple notifications can stack
- Slide-in animation
- Positioned bottom-right

## 🔒 Confirmations & Safety

### Destructive Actions with Modals
1. **Wipe Server**
   - Shows what will happen
   - Lists consequences
   - Asks for confirmation
   - Dark/dangerous styling

2. **Delete Backup**
   - Shows backup info
   - Confirms deletion
   - Emphasizes irreversibility
   - Dark/dangerous styling

3. **Restore Backup**
   - Shows backup date
   - Lists what will happen
   - Warns about data replacement
   - Dark/dangerous styling

4. **Ban Player**
   - Shows player name
   - Optional reason field
   - Emphasized as dangerous
   - Dark/dangerous styling

## ⚙️ Settings Page

**Location**: `/app/settings/page.tsx`

### General Settings
- Dark Mode toggle (currently enforced)
- Auto-refresh interval selector
  - 5 seconds (fast)
  - 10 seconds
  - 30 seconds
  - 1 minute (slow)

### Notification Settings
- Master toggle for notifications
- Per-event toggles when enabled:
  - Server Down alerts
  - Wipe Complete alerts
  - Backup Failed alerts

### Backup Settings
- Auto-backup before wipe toggle
- Auto-backup timing

### API Configuration
- API endpoint display (read-only)
- Connection status indicator
- Shows if backend is connected

### About Section
- Version number
- Technology stack
- Framework information

### Save Settings
- "Save Settings" button
- Stores to localStorage
- Success toast notification

## 📱 Responsive Design

### Mobile (< 768px)
- Single column layouts
- Sidebar hidden (collapsible menu in Navbar)
- Compact card designs
- Full-width buttons
- Touch-friendly tap targets (48px minimum)

### Tablet (768px - 1024px)
- 2-column layouts
- Sidebar visible
- Medium-sized cards
- Side-by-side components

### Desktop (> 1024px)
- 3+ column layouts
- Sidebar visible
- Larger cards with more info
- Side panels and details
- Optimized spacing

## 🎯 Navigation

### Top Navigation (Navbar)
- App logo and version
- Responsive menu toggle
- User profile indicator
- Backend connection status

### Left Sidebar
- Dashboard link
- Servers link
- Create Server link (highlighted)
- Settings link
- Backend status indicator

### Breadcrumbs
- Not explicitly shown but URL-based
- Back buttons on detail pages
- Return to dashboard links

## ⏱️ Auto-refresh Intervals

- Dashboard stats: 5 seconds
- Server detail page: 5 seconds
- Player list: 5 seconds
- Performance charts: 5 minutes (less frequent for performance)
- Configurable in Settings (global setting)

## 🔄 Data Refresh Strategies

- **Real-time**: Server status, player count, CPU/RAM (5s)
- **Near-real-time**: Charts and performance metrics (5min)
- **On-demand**: Configurations, schedules, backups (manual or page load)
- **Cleanup**: All intervals cleared when unmounting components

## 🌐 API Integration Points

### Authentication
- Backend handles authentication
- Frontend doesn't store secrets
- RCON password stored on backend only

### Error Handling
- API errors show toast notifications
- Network failures detected and reported
- Connection issues surface in UI

### Loading States
- Spinners during API calls
- Buttons disabled during pending operations
- Modal loading states for confirmations

---

This feature set provides comprehensive server management capabilities with a focus on user safety, real-time information, and beautiful UX.
