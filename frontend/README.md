# Rust Server Lifecycle Manager v2 - Frontend

A beautiful, modern web interface for managing Rust game servers with real-time monitoring, backup management, and comprehensive server controls.

## 🚀 Features

### Core Features
- **Dashboard** - Quick overview of all servers with real-time stats
- **Server Management** - Start, stop, restart, and wipe servers with confirmation dialogs
- **Real-time Monitoring** - CPU, RAM, FPS, player count with live updates
- **Charts & Analytics** - 24-hour performance history with Recharts
- **Player Management** - View, kick, and ban players
- **Console Access** - RCON command execution with history
- **Backup Management** - Create, restore, and delete backups
- **Wipe Scheduler** - Schedule automatic wipes with custom intervals
- **Server Configuration** - Edit all server settings (map size, loot, difficulty, etc.)

### UX Features
- Beautiful dark admin theme
- Responsive design (mobile + desktop)
- Real-time stats refresh (5 seconds)
- Toast notifications for all actions
- Confirmation modals for destructive actions
- Loading states and error handling
- Empty states for better UX

## 📋 Prerequisites

- Node.js 18+ (recommended 20+)
- npm or yarn
- Backend API running on `http://localhost:8000` (configurable)

## 🛠️ Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment**:
```bash
# .env.local is already configured
# Update NEXT_PUBLIC_API_URL if your backend is on a different port/URL
echo "NEXT_PUBLIC_API_URL=http://your-backend-url:port" >> .env.local
```

3. **Run development server**:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Build & Deploy

### Development
```bash
npm run dev    # Start dev server with hot reload
```

### Production Build
```bash
npm run build  # Build for production
npm start      # Start production server
npm run lint   # Run ESLint
npm run type-check  # Run TypeScript type check
```

## 📁 Project Structure

```
frontend/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # Root layout with Navbar, Sidebar, Toast
│   ├── page.tsx             # Dashboard
│   ├── globals.css          # Global styles
│   ├── servers/
│   │   ├── page.tsx         # Server list
│   │   ├── create/
│   │   │   └── page.tsx     # Create Server Wizard (5 steps)
│   │   └── [id]/
│   │       ├── page.tsx     # Server dashboard
│   │       ├── console.tsx  # RCON console
│   │       ├── players.tsx  # Player management
│   │       ├── config.tsx   # Server configuration
│   │       ├── wipe.tsx     # Wipe scheduler
│   │       └── backups.tsx  # Backup management
│   └── settings/
│       └── page.tsx         # Settings page
├── components/              # React components
│   ├── Navbar.tsx          # Top navigation
│   ├── Sidebar.tsx         # Left sidebar navigation
│   ├── Toast.tsx           # Toast notifications
│   ├── ConfirmModal.tsx    # Confirmation dialog
│   ├── StatCard.tsx        # Stat display component
│   ├── Chart.tsx           # Recharts wrapper
│   ├── ServerCard.tsx      # Server info card
│   └── Console.tsx         # RCON console component
├── lib/
│   ├── api.ts              # API client (axios)
│   ├── store.ts            # State management (zustand)
│   └── utils.ts            # Utility functions
├── types/
│   └── index.ts            # TypeScript types
├── public/                 # Static assets
├── tsconfig.json           # TypeScript config
├── tailwind.config.ts      # Tailwind CSS config
├── next.config.ts          # Next.js config
├── postcss.config.mjs      # PostCSS config
└── package.json            # Dependencies
```

## 🎨 Design System

### Colors
- **Dark Theme**: `dark-800` (primary bg), `dark-700` (cards), `dark-900` (page bg)
- **Accent**: `accent-500` (orange, primary CTA)
- **Status**: Green (running), Red (error), Yellow (warning), Blue (info)

### Components
- **btn**: Base button styles
  - `btn-primary`: Primary action (orange)
  - `btn-secondary`: Secondary action
  - `btn-danger`: Destructive action (red)
  - `btn-success`: Positive action (green)
- **card**: Container with border and padding
- **input**: Form input with focus states
- **select**: Select dropdown
- **badge**: Status indicator
- **stat-card**: Statistics display

## 🔌 API Integration

The frontend communicates with the backend via REST API using the `apiClient` in `lib/api.ts`.

### Key Endpoints Used
- `GET /servers` - List all servers
- `GET /servers/:id` - Get server details
- `POST /servers` - Create new server
- `POST /servers/:id/start|stop|restart` - Server control
- `POST /servers/:id/console` - Execute RCON command
- `GET /servers/:id/players` - Get player list
- `POST /servers/:id/players/:steamId/kick|ban` - Player management
- `GET /servers/:id/config` - Get server config
- `PUT /servers/:id/config` - Update server config
- `GET /servers/:id/stats` - Get performance stats
- `GET /servers/:id/wipe-schedule` - Get wipe schedule
- `PUT /servers/:id/wipe-schedule` - Update wipe schedule
- `POST /servers/:id/wipe` - Manual wipe
- `GET /servers/:id/backups` - List backups
- `POST /servers/:id/backups` - Create backup
- `POST /servers/:id/backups/:backupId/restore` - Restore backup
- `DELETE /servers/:id/backups/:backupId` - Delete backup

## 🔄 State Management

Uses **Zustand** for lightweight state management:
- `useToastStore` - Toast notifications
- `useServerStore` - Server list and current server

## 🎯 Key Features Deep Dive

### Create Server Wizard
5-step form with validation:
1. Basic Info (name, description)
2. World Settings (map size, seed)
3. Game Settings (loot, decay, difficulty, max players)
4. Wipe Schedule (cadence selection)
5. Review & Create (summary with confirmation)

### Real-time Monitoring
- Auto-refresh every 5 seconds for live stats
- Chart shows last 24 hours of data
- Updates every 5 minutes for charts
- CPU, RAM, FPS, player count tracking

### Backup Management
- Automatic backups before wipes
- Manual backup creation
- Restore with confirmation
- Storage size tracking
- Backup history with reasons

### Wipe Scheduler
- Pre-configured cadences (weekly, bi-weekly, monthly)
- Custom wipe intervals
- Manual wipe with automatic backup
- Wipe history tracking

## 🚨 Error Handling

- API errors show toast notifications
- Form validation with inline error messages
- Confirmation dialogs for destructive actions
- Loading states during API calls
- Empty states for lists

## 📱 Responsive Design

- **Mobile**: Single column, compact components
- **Tablet**: 2-column layouts
- **Desktop**: Full 3+ column layouts
- Sidebar collapses on mobile
- Touch-friendly button sizes

## 🔒 Security

- Input validation on all forms
- RCON password protected (from backend)
- Confirmation dialogs for dangerous actions
- TypeScript for type safety
- Environment variables for API URL

## 🎯 Performance

- Code splitting with Next.js dynamic imports
- Image optimization
- Recharts for efficient data visualization
- Zustand for minimal re-renders
- CSS-in-JS with Tailwind (no runtime overhead)

## 📖 Available Scripts

```bash
npm run dev         # Development server with hot reload
npm run build       # Production build
npm start          # Start production server
npm run lint       # Run ESLint
npm run type-check # TypeScript type checking
```

## 🛠️ Customization

### Change API URL
Edit `.env.local`:
```
NEXT_PUBLIC_API_URL=http://your-backend:8000
```

### Customize Theme
Edit `tailwind.config.ts` to change colors, spacing, or other theme values.

### Modify Refresh Intervals
- Stats refresh: Edit polling intervals in `useEffect` calls
- Chart data: Adjust `fetchStats` interval
- Server list: Adjust fetch interval in Dashboard

## 🐛 Common Issues

### Backend not connecting
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Ensure backend is running on the configured port
- Check browser console for CORS errors

### Charts not rendering
- Verify Recharts is installed: `npm install recharts`
- Check data format matches expected types

### Styles not loading
- Clear Next.js cache: `rm -rf .next`
- Rebuild: `npm run build`

## 📝 Notes

- All timestamps are formatted in user's local timezone
- File sizes use binary units (KB, MB, GB)
- Player positions (x, y, z) are server coordinates
- Server status updates every 5 seconds automatically

## 🚀 Future Enhancements

- WebSocket for real-time updates
- Dark/Light theme toggle
- Custom server groups
- Advanced analytics dashboard
- Player reputation system
- Server health alerts
- Multi-language support

## 📄 License

Proprietary - Rust Server Lifecycle Manager v2

## 🤝 Support

For issues or questions, contact the development team.

---

Built with ❤️ using Next.js 16, React 19, TypeScript, and Tailwind CSS
