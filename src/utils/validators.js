/**
 * Validation & privacy-safe text helpers for RE:FOUND local prototype.
 */

export function sanitizeText(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

export function isValidDateInput(dateStr) {
  if (!dateStr) return false;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  // Allow up to 1 day ahead for timezone variance, reject absurd future dates
  const maxAllowed = new Date(now.getTime() + 86400000);
  const minAllowed = new Date('2020-01-01');
  return parsed <= maxAllowed && parsed >= minAllowed;
}

export function validateReportPayload(report) {
  const errors = [];
  if (!report || typeof report !== 'object') {
    return { valid: false, errors: ['Report payload is invalid.'] };
  }
  if (!['lost', 'found'].includes(report.type)) {
    errors.push('Report type must be lost or found.');
  }
  if (!report.itemName || report.itemName.trim().length < 2) {
    errors.push('Item name must be at least 2 characters.');
  }
  if (!report.category) {
    errors.push('Object category is required.');
  }
  if (!report.locationLabel || report.locationLabel.trim().length < 2) {
    errors.push('Approximate location is required.');
  }
  if (report.eventDate && !isValidDateInput(report.eventDate)) {
    errors.push('Date is invalid or out of acceptable range.');
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Masks sensitive ownership secrets from public cards.
 * Only generalized zone/area and public summary are shown until ownership is verified.
 */
export function getPublicLocationLabel(report) {
  if (!report) return 'Approximate area hidden';
  if (report.locationZone) {
    return `${report.locationLabel} (${report.locationZone})`;
  }
  return report.locationLabel || 'Area undisclosed';
}

export function maskSecretDetails(text) {
  if (!text) return 'Protected until ownership verification';
  return 'Hidden for owner verification security';
}
