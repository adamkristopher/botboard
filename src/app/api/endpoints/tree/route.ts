/**
 * GET /api/endpoints/tree
 * Proxy to Endpoints API and transform for dashboard
 */

import { NextResponse } from 'next/server';

const API_URL = process.env.ENDPOINTS_API_URL || 'https://endpoints.work';
const API_KEY = process.env.ENDPOINTS_API_KEY || '';

interface RawEndpoint {
  id: number;
  path: string;
  slug: string;
  itemCount: number;
}

interface RawCategory {
  name: string;
  endpoints: RawEndpoint[];
}

interface RawTreeResponse {
  categories: RawCategory[];
}

function formatName(slug: string): string {
  // Check for timestamp patterns like "hourly-20260201-1100"
  const timestampMatch = slug.match(/^(hourly|daily|weekly)-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/);
  if (timestampMatch) {
    const [, prefix, year, month, day, hour, minute] = timestampMatch;
    const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
    const monthName = date.toLocaleDateString('en-US', { month: 'long' });
    const dayNum = Number(day);
    const suffix = dayNum === 1 || dayNum === 21 || dayNum === 31 ? 'st'
                 : dayNum === 2 || dayNum === 22 ? 'nd'
                 : dayNum === 3 || dayNum === 23 ? 'rd' : 'th';
    const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `${monthName} ${dayNum}${suffix}, ${year} at ${timeStr}`;
  }

  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function GET(): Promise<Response> {
  try {
    const response = await fetch(`${API_URL}/api/endpoints/tree`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch from Endpoints API' },
        { status: response.status }
      );
    }

    const raw: RawTreeResponse = await response.json();

    // Transform to our expected format
    const categories = raw.categories.map(cat => ({
      name: formatName(cat.name),
      endpoints: cat.endpoints.map(ep => {
        // If slug is "index", just use category name; otherwise show both
        const displayName = ep.slug === 'index'
          ? formatName(cat.name)
          : formatName(cat.name) + ' → ' + formatName(ep.slug);
        return {
          path: ep.path.replace(/^\//, ''), // Remove leading slash
          name: displayName,
          itemCount: ep.itemCount,
          category: cat.name,
        };
      }),
    }));

    const totalEndpoints = categories.reduce((sum, cat) => sum + cat.endpoints.length, 0);

    return NextResponse.json({ categories, totalEndpoints });
  } catch (error) {
    console.error('Endpoints API error:', error);
    return NextResponse.json(
      { error: 'Failed to connect to Endpoints API' },
      { status: 500 }
    );
  }
}
