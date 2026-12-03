import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateSessionId(): string {
  return crypto.randomUUID();
}

export function getInitials(username: string): string {
  return username
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getRoleBadgeColor(role: string): string {
  const colors: Record<string, string> = {
    user: 'bg-ocean text-white',
    pirate: 'bg-tangerine text-white',
    marine: 'bg-cyan-500 text-white',
    dasher: 'bg-straw text-clay-dark',
    admin: 'bg-danger text-white',
  };
  return colors[role] || colors.user;
}

export function getRoleDisplayName(role: string): string {
  const names: Record<string, string> = {
    user: 'User',
    pirate: 'Pirate',
    marine: 'Marine',
    dasher: 'Dasher',
    admin: 'Admin',
  };
  return names[role] || role;
}

export function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    user: '#1E90FF',
    pirate: '#FF8C00',
    marine: '#00CED1',
    dasher: '#FFD700',
    admin: '#FF4500',
  };
  return colors[role] || colors.user;
}

export function getMaxFileSize(role: string): number {
  switch (role) {
    case 'marine': return 15 * 1024 * 1024;
    case 'pirate': return 5 * 1024 * 1024;
    case 'dasher':
    case 'admin': return 300 * 1024 * 1024 * 1024;
    default: return 0;
  }
}

export function canUploadGif(role: string): boolean {
  return role !== 'user';
}

export function canUploadToIndex(role: string): boolean {
  return role === 'admin' || role === 'dasher';
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function getLetterFromTitle(title: string): string {
  const firstChar = title.trim().charAt(0).toUpperCase();
  if (/[A-Z]/.test(firstChar)) return firstChar;
  return '#';
}