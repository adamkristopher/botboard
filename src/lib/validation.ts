/**
 * Input validation utilities for API routes
 */

import type { LogLevel } from '@/lib/types/log';

const VALID_LOG_LEVELS: LogLevel[] = ['debug', 'info', 'warn', 'error', 'trace'];

/**
 * Validate and sanitize date parameter (YYYY-MM-DD format only)
 * Prevents path traversal attacks like "../../etc/passwd"
 */
export function validateDate(date: string | null): string | null {
  if (!date) return null;

  // Strict regex: only YYYY-MM-DD format, no special characters
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;

  // Verify it's a valid calendar date
  const parsed = new Date(date + 'T00:00:00Z');
  if (isNaN(parsed.getTime())) return null;

  // Verify the date components match (catches invalid dates like 2026-02-30)
  const [year, month, day] = date.split('-').map(Number);
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() + 1 !== month ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Validate log level is a known value
 */
export function validateLogLevel(level: string | null): LogLevel | undefined {
  if (!level) return undefined;
  return VALID_LOG_LEVELS.includes(level as LogLevel) ? (level as LogLevel) : undefined;
}

/**
 * Validate and clamp pagination parameters
 */
export function validatePagination(
  limit: string | null,
  offset: string | null,
  maxLimit = 500
): { limit: number; offset: number } {
  const parsedLimit = limit ? parseInt(limit, 10) : 100;
  const parsedOffset = offset ? parseInt(offset, 10) : 0;

  return {
    limit: Math.min(Math.max(1, isNaN(parsedLimit) ? 100 : parsedLimit), maxLimit),
    offset: Math.max(0, isNaN(parsedOffset) ? 0 : parsedOffset),
  };
}

/**
 * Validate endpoint path segments
 * Only allows alphanumeric characters, hyphens, and underscores
 * Rejects path traversal attempts
 */
export function validateEndpointPath(segments: string[]): string[] | null {
  if (!segments || segments.length === 0) return null;

  // Pattern: alphanumeric, hyphens, underscores only
  const pathRegex = /^[a-zA-Z0-9_-]+$/;

  for (const segment of segments) {
    // Reject empty segments
    if (!segment) return null;

    // Reject traversal attempts
    if (segment === '..' || segment === '.') return null;

    // Reject invalid characters
    if (!pathRegex.test(segment)) return null;
  }

  return segments;
}
