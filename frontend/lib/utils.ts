import clsx, { type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function getServerStatusColor(status: string): string {
  switch (status) {
    case 'running':
      return 'text-green-400';
    case 'stopped':
      return 'text-gray-400';
    case 'creating':
      return 'text-yellow-400';
    case 'error':
      return 'text-red-400';
    default:
      return 'text-gray-400';
  }
}

export function getServerStatusBgColor(status: string): string {
  switch (status) {
    case 'running':
      return 'bg-green-500/20';
    case 'stopped':
      return 'bg-gray-500/20';
    case 'creating':
      return 'bg-yellow-500/20';
    case 'error':
      return 'bg-red-500/20';
    default:
      return 'bg-gray-500/20';
  }
}

export function truncateString(str: string, length: number): string {
  return str.length > length ? str.substring(0, length) + '...' : str;
}

export function generateRandomSeed(): string {
  return Math.floor(Math.random() * 999999999).toString();
}

export function validateServerName(name: string): boolean {
  return name.length >= 3 && name.length <= 64;
}

export function validatePort(port: number): boolean {
  return port >= 8000 && port <= 16000;
}

export function validateMaxPlayers(maxPlayers: number): boolean {
  return maxPlayers >= 1 && maxPlayers <= 300;
}

export function validateMapSize(mapSize: number): boolean {
  return [1000, 2000, 3000, 4000].includes(mapSize);
}
