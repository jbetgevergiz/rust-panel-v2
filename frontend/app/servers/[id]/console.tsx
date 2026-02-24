'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Console } from '@/components/Console';

export default function ConsolePage() {
  const params = useParams();
  const serverId = params.id as string;

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Server Console</h1>
          <p className="text-gray-400">Execute RCON commands on your server</p>
        </div>
        <Link href={`/servers/${serverId}`} className="btn btn-secondary">
          ← Back to Server
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <Console serverId={serverId} title="RCON Console" />
        </div>

        <div className="space-y-4">
          <div className="card">
            <h3 className="text-lg font-bold mb-4">Common Commands</h3>
            <div className="space-y-2 text-sm">
              <div className="p2 bg-dark-700 rounded p-2 hover:bg-dark-600 cursor-pointer transition-colors">
                <code className="text-accent-400">say Hello World</code>
              </div>
              <div className="p2 bg-dark-700 rounded p-2 hover:bg-dark-600 cursor-pointer transition-colors">
                <code className="text-accent-400">status</code>
              </div>
              <div className="p2 bg-dark-700 rounded p-2 hover:bg-dark-600 cursor-pointer transition-colors">
                <code className="text-accent-400">players</code>
              </div>
              <div className="p2 bg-dark-700 rounded p-2 hover:bg-dark-600 cursor-pointer transition-colors">
                <code className="text-accent-400">server.wipe</code>
              </div>
              <div className="p2 bg-dark-700 rounded p-2 hover:bg-dark-600 cursor-pointer transition-colors">
                <code className="text-accent-400">save</code>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-bold mb-2">📚 Help</h3>
            <p className="text-sm text-gray-400">
              Use RCON to execute commands directly on your server. Type commands and press Enter to execute.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
