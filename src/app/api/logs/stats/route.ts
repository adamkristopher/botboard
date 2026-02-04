/**
 * GET /api/logs/stats
 * Get log statistics for a date
 */

import { NextResponse } from 'next/server';
import { calculateStats } from '@/lib/services/logs';

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || undefined;

    const stats = await calculateStats(date);
    return NextResponse.json({ stats, date: date || new Date().toISOString().split('T')[0] });
  } catch (error) {
    if (error instanceof Error && error.message.includes('ENOENT')) {
      return NextResponse.json(
        { error: 'Log file not found' },
        { status: 404 }
      );
    }
    console.error('Error calculating stats:', error);
    return NextResponse.json(
      { error: 'Failed to calculate stats' },
      { status: 500 }
    );
  }
}
