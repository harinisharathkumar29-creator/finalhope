export function generateId(prefix = 'rf') {
  const rand = Math.random().toString(36).slice(2, 7);
  const ts = Date.now().toString(36).slice(-5);
  return `${prefix}-${ts}${rand}`;
}

export function formatDate(isoOrDate) {
  if (!isoOrDate) return 'Date not specified';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return 'Date not specified';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `$${num.toFixed(2)}`;
}

export function getInitials(name = 'User') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
