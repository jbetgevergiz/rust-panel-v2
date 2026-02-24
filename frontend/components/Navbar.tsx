'use client';

import Link from 'next/link';
import { useState } from 'react';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-dark-800 border-b border-dark-700 sticky top-0 z-40">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold gradient-text">
            Rust Manager
          </h1>
          <span className="text-xs bg-accent-500/20 text-accent-400 px-2 py-1 rounded">
            v2.0
          </span>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/"
              className="text-gray-400 hover:text-gray-200 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/servers"
              className="text-gray-400 hover:text-gray-200 transition-colors"
            >
              Servers
            </Link>
            <Link
              href="/settings"
              className="text-gray-400 hover:text-gray-200 transition-colors"
            >
              Settings
            </Link>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden flex flex-col gap-1 w-8 h-8"
          >
            <span className="w-full h-0.5 bg-gray-400 rounded transition-all"></span>
            <span className="w-full h-0.5 bg-gray-400 rounded transition-all"></span>
            <span className="w-full h-0.5 bg-gray-400 rounded transition-all"></span>
          </button>

          <div className="w-8 h-8 rounded-full bg-accent-500/20 border border-accent-500 flex items-center justify-center text-accent-400 text-xs font-bold">
            US
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-dark-700 px-6 py-4 space-y-3">
          <Link
            href="/"
            className="block text-gray-400 hover:text-gray-200 transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/servers"
            className="block text-gray-400 hover:text-gray-200 transition-colors"
          >
            Servers
          </Link>
          <Link
            href="/settings"
            className="block text-gray-400 hover:text-gray-200 transition-colors"
          >
            Settings
          </Link>
        </div>
      )}
    </nav>
  );
}
