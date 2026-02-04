/**
 * GET /api/logs
 * Fetch and filter OpenClaw log entries
 */

import { NextResponse } from 'next/server';
import { fetchLogs } from '@/lib/services/logs';
import { validateDate, validateLogLevel, validatePagination } from '@/lib/validation';

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);

    // Validate date parameter (prevents path traversal)
    const rawDate = searchParams.get('date');
    const date = validateDate(rawDate);
    if (rawDate && !date) {
      return NextResponse.json(
        { error: 'Invalid date format. Expected YYYY-MM-DD.' },
        { status: 400 }
      );
    }

    // Validate log level
    const level = validateLogLevel(searchParams.get('level'));

    // Validate and clamp pagination
    const { limit, offset } = validatePagination(
      searchParams.get('limit'),
      searchParams.get('offset')
    );

    const result = await fetchLogs({
      date: date || undefined,
      level,
      limit,
      offset,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message.includes('ENOENT')) {
      return NextResponse.json(
        { error: 'Log file not found' },
        { status: 404 }
      );
    }
    console.error('Error fetching logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}
