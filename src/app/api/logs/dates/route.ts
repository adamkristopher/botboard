/**
 * GET /api/logs/dates
 * List available log file dates
 */

import { NextResponse } from 'next/server';
import { getAvailableDates } from '@/lib/services/logs';

export async function GET(): Promise<Response> {
  const dates = await getAvailableDates();
  return NextResponse.json({ dates });
}
