export const RISK_COLORS = {
  CRITICAL: '#ef4444',
  HIGH: '#f97316',
  MEDIUM: '#f59e0b',
  LOW: '#22c55e',
};

export const RISK_BG = {
  CRITICAL: '#fef2f2',
  HIGH: '#fff7ed',
  MEDIUM: '#fffbeb',
  LOW: '#f0fdf4',
};

export const STATUS_COLORS = {
  REPORTED: '#6b7280',
  VERIFYING: '#3b82f6',
  TEAM_ASSIGNED: '#8b5cf6',
  RESPONDING: '#f97316',
  RESOLVED: '#22c55e',
};

export const SPECIES_EMOJI = {
  'Asiatic Lion': '🦁',
  'Leopard': '🐆',
};

export function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function timeSince(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 24) return `${Math.floor(h / 24)}d ago`;
  if (h > 0) return `${h}h ${m}m ago`;
  return `${m}m ago`;
}
