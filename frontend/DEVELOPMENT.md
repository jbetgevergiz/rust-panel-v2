# Development Guide - Rust Server Manager Frontend

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ (check with `node --version`)
- npm 10+ (check with `npm --version`)
- Git
- A code editor (VS Code recommended)

### Initial Setup

1. **Clone and install**:
```bash
cd rust-panel-v2/frontend
npm install
```

2. **Set up environment**:
```bash
cp .env.local.example .env.local  # Or create manually
```

3. **Start development server**:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure Overview

### Core Directories

```
app/                    # Next.js App Router (pages/routes)
  ├── page.tsx         # Dashboard home page
  ├── layout.tsx       # Root layout with navigation
  ├── globals.css      # Global Tailwind styles
  └── servers/         # Server routes
      ├── page.tsx     # Server list
      ├── create/      # Create server wizard
      └── [id]/        # Server detail routes

components/            # Reusable React components
  ├── Navbar.tsx
  ├── Sidebar.tsx
  ├── ServerCard.tsx
  ├── Console.tsx
  └── ... more components

lib/                   # Utilities and helpers
  ├── api.ts          # API client (axios wrapper)
  ├── store.ts        # Zustand store (state management)
  └── utils.ts        # Helper functions

types/                 # TypeScript type definitions
  └── index.ts        # All shared types

public/               # Static assets (images, etc.)
```

## 🛠️ Development Workflow

### 1. Creating a New Page

Example: Creating a new settings page

```typescript
// app/settings/page.tsx
'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({});

  return (
    <div className="p-6 lg:p-8">
      <h1 className="text-4xl font-bold mb-2">Settings</h1>
      {/* Page content */}
    </div>
  );
}
```

Key points:
- Use `'use client'` at top for interactive components
- Pages should be in `app/` directory with `page.tsx` name
- URL is automatically generated from file path

### 2. Creating a Component

Example: Creating a custom card component

```typescript
// components/CustomCard.tsx
'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CustomCardProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function CustomCard({ title, children, className }: CustomCardProps) {
  return (
    <div className={cn('card', className)}>
      <h3 className="text-lg font-bold mb-4">{title}</h3>
      {children}
    </div>
  );
}
```

Best practices:
- Use TypeScript interfaces for props
- Use `'use client'` only when needed (interactivity)
- Use `cn()` for conditional classes
- Export from `components/index.ts` for easy imports

### 3. Using the API Client

```typescript
import { apiClient } from '@/lib/api';

// In a component
const fetchServers = async () => {
  try {
    const response = await apiClient.getServers();
    if (response.success && response.data) {
      setServers(response.data);
    }
  } catch (error) {
    console.error('Failed to fetch servers');
  }
};
```

### 4. Using State Management (Zustand)

```typescript
import { useToastStore, useServerStore } from '@/lib/store';

// In a component
const { addToast } = useToastStore();
const { servers, addServer } = useServerStore();

// Show notification
addToast({
  type: 'success',
  message: 'Server created!',
  duration: 3000,
});
```

## 🎨 Styling Guide

### Tailwind CSS Classes

We use Tailwind CSS with custom utility classes defined in `globals.css`:

```html
<!-- Buttons -->
<button className="btn btn-primary">Primary</button>
<button className="btn btn-secondary">Secondary</button>
<button className="btn btn-danger">Danger</button>

<!-- Cards -->
<div className="card">Card content</div>
<div className="card-sm">Smaller card</div>

<!-- Inputs -->
<input className="input" type="text" />
<select className="select">
  <option>Option</option>
</select>

<!-- Badges -->
<span className="badge badge-success">Success</span>
<span className="badge badge-error">Error</span>
<span className="badge badge-warning">Warning</span>

<!-- Stats -->
<div className="stat-card">Stat content</div>
```

### Color System

```typescript
// Dark theme colors (from tailwind.config.ts)
dark-900   // Page background
dark-800   // Cards, panels
dark-700   // Borders, active states
dark-600   // Hover states

// Accent colors
accent-500 // Primary action (orange)
accent-600 // Hover state

// Status colors
green-400  // Running, success
red-400    // Error, danger
yellow-400 // Warning
blue-400   // Info
```

### Responsive Design

```html
<!-- Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns -->
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</div>

<!-- Hidden on mobile, visible on desktop -->
<div className="hidden md:block">Desktop only</div>

<!-- Visible on mobile, hidden on desktop -->
<div className="md:hidden">Mobile only</div>
```

## 🔄 Data Flow

### Server State Management

```
API Call (apiClient)
    ↓
Store Update (zustand)
    ↓
Component Re-render
    ↓
UI Update
```

Example:
```typescript
// 1. API call
const response = await apiClient.getServers();

// 2. Update store
useServerStore.setState({ servers: response.data });

// 3. Component reads from store (automatic re-render)
const { servers } = useServerStore();
```

### Real-time Updates

For auto-refreshing data:

```typescript
useEffect(() => {
  const fetchData = async () => {
    // Fetch and update
  };

  fetchData();
  const interval = setInterval(fetchData, 5000); // Every 5 seconds

  return () => clearInterval(interval); // Cleanup
}, []);
```

## 🧪 Testing Best Practices

### Manual Testing Checklist

Before submitting changes:

- [ ] Component renders without errors
- [ ] All buttons are clickable
- [ ] Forms validate correctly
- [ ] API calls work (check Network tab)
- [ ] Responsive on mobile/tablet/desktop
- [ ] No console errors or warnings
- [ ] Dark theme looks good
- [ ] Buttons show loading states

### Testing with Mock Data

For development without a backend:

```typescript
// lib/api.ts - Add mock responses
const mockServers: Server[] = [
  {
    id: '1',
    name: 'Test Server',
    status: 'running',
    players: 10,
    maxPlayers: 100,
    cpu: 45,
    ram: 60,
    // ... other properties
  },
];

// Return mock data in development
if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_MOCK_API === 'true') {
  return { success: true, data: mockServers };
}
```

## 🐛 Debugging Tips

### Browser DevTools

1. **React DevTools**: Inspect component hierarchy and props
2. **Network Tab**: Monitor API calls
3. **Console**: Check for errors
4. **Application Tab**: View local storage

### VS Code Extensions

Recommended:
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- TypeScript Vue Plugin

### Common Issues

**"Cannot find module '@/types'"**
- Check `tsconfig.json` path aliases
- Restart TypeScript server in VS Code

**Styles not applying**
- Check class names (Tailwind is case-sensitive)
- Clear Next.js cache: `rm -rf .next`
- Rebuild: `npm run build`

**API not connecting**
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify backend is running
- Check browser console Network tab

## 📝 Code Standards

### TypeScript

```typescript
// Good - explicit types
interface User {
  id: string;
  name: string;
  email: string;
}

function getUser(id: string): Promise<User> {
  // ...
}

// Avoid - implicit any
function getUser(id) {
  // ...
}
```

### React Components

```typescript
// Good - typed props
interface MyComponentProps {
  title: string;
  onSubmit: (value: string) => void;
  isLoading?: boolean;
}

export function MyComponent({ title, onSubmit, isLoading = false }: MyComponentProps) {
  // ...
}

// Avoid - untyped
function MyComponent(props) {
  // ...
}
```

### Comments

```typescript
// Good - explains why, not what
const serverRefreshInterval = 5000; // Refresh every 5s for real-time updates

// Avoid - states the obvious
const x = 5; // Set x to 5
```

## 🔍 Code Review Checklist

When reviewing PRs:

- [ ] Code follows TypeScript best practices
- [ ] Components are properly typed
- [ ] No console.log() statements left in
- [ ] Error handling is present
- [ ] Loading states are shown
- [ ] Accessibility (alt text, labels, etc.)
- [ ] Responsive design tested
- [ ] No performance regressions
- [ ] Tests pass: `npm run lint && npm run type-check`

## 📦 Adding Dependencies

```bash
# Add production dependency
npm install package-name

# Add dev dependency
npm install --save-dev @types/package-name

# Remove dependency
npm uninstall package-name
```

After adding dependencies:
- Update lockfile (automatically done)
- Test build: `npm run build`
- Test type-check: `npm run type-check`

## 🚀 Performance Optimization

### Image Optimization

```typescript
// Bad - using <img>
<img src="/server-icon.png" />

// Good - using Next.js Image (if needed)
import Image from 'next/image';
<Image src="/server-icon.png" alt="Server" width={32} height={32} />
```

### Code Splitting

```typescript
// Dynamic imports for large components
const HeavyComponent = dynamic(() => import('@/components/Heavy'), {
  loading: () => <Skeleton />,
});
```

### Memoization

```typescript
// Prevent unnecessary re-renders
const MemoizedComponent = memo(MyComponent);
```

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Zustand Documentation](https://github.com/pmndrs/zustand)

## 🎯 Commit Message Convention

```
type: brief description

Optional longer explanation of changes.

type can be:
- feat: new feature
- fix: bug fix
- docs: documentation
- refactor: code restructure
- perf: performance improvement
- test: adding tests
- chore: dependency updates
```

Example:
```
feat: add server backup restoration

- Implement restore endpoint integration
- Add confirmation modal for safety
- Show restore progress indicator
```

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and test
3. Commit with good messages
4. Push and create pull request
5. Wait for review and merge

---

Happy coding! 💻

