'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/servers', label: 'Servers', icon: '🖥️' },
  { href: '/servers/create', label: 'Create Server', icon: '✨', highlight: true },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-64 bg-dark-800 border-r border-dark-700 p-4 space-y-4">
      <div className="px-4 py-3 mb-4">
        <h2 className="text-xl font-bold gradient-text">RustServ</h2>
      </div>

      <nav className="flex-1 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                w-full px-4 py-3 rounded-lg font-medium transition-all duration-200
                flex items-center gap-3
                ${
                  isActive
                    ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/20'
                    : item.highlight
                    ? 'bg-accent-500/10 text-accent-400 hover:bg-accent-500/20'
                    : 'text-gray-400 hover:bg-dark-700 hover:text-gray-200'
                }
              `}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-dark-700 pt-4 space-y-2">
        <div className="text-xs text-gray-500 font-semibold uppercase tracking-wide px-4 mb-3">
          Status
        </div>
        <div className="px-4 py-2 text-sm">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            <span className="text-gray-300">Online</span>
          </div>
          <div className="text-xs text-gray-500">Backend: Connected</div>
        </div>
      </div>
    </aside>
  );
}
