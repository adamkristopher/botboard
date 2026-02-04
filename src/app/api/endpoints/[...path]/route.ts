/**
 * GET /api/endpoints/[...path]
 * Proxy to Endpoints API and transform for dashboard
 */

import { NextResponse } from 'next/server';
import { validateEndpointPath } from '@/lib/validation';

const API_URL = process.env.ENDPOINTS_API_URL || 'https://endpoints.work';
const API_KEY = process.env.ENDPOINTS_API_KEY || '';

interface RawMetadataItem {
  summary?: string;
  entities?: string[];
  filePath?: string | null;
  fileType?: string;
  originalText?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ParsedData {
  title: string;
  fields: Array<{ key: string; label: string; value: unknown }>;
  raw: Record<string, unknown> | null;
}

function parseOriginalText(text?: string): ParsedData {
  if (!text) return { title: '', fields: [], raw: null };

  try {
    const data = JSON.parse(text);
    if (typeof data !== 'object' || data === null) {
      return { title: text.slice(0, 50), fields: [], raw: null };
    }

    // Extract title from what_happened (first ~6 words)
    let title = '';
    if (data.what_happened) {
      const words = data.what_happened.split(' ');
      title = words.slice(0, 6).join(' ') + (words.length > 6 ? '...' : '');
    } else if (data.topic) {
      title = formatLabel(data.topic);
    }

    // Extract other fields (skip topic, timestamp, what_happened for the title)
    const skipKeys = ['topic', 'timestamp', 'what_happened'];
    const fields = Object.entries(data)
      .filter(([key]) => !skipKeys.includes(key))
      .map(([key, value]) => ({
        key,
        label: formatLabel(key),
        value,
      }));

    return { title, fields, raw: data };
  } catch {
    return { title: text.slice(0, 50), fields: [], raw: null };
  }
}

function formatLabel(key: string): string {
  return key
    .split(/[_-]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

interface RawEndpointResponse {
  endpoint: {
    id: number;
    path: string;
    category: string;
    slug: string;
  };
  metadata: {
    oldMetadata: Record<string, RawMetadataItem>;
    newMetadata: Record<string, RawMetadataItem>;
  };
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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  try {
    const { path } = await params;

    // Validate path segments (prevents path traversal and injection)
    const validPath = validateEndpointPath(path);
    if (!validPath) {
      return NextResponse.json(
        { error: 'Invalid endpoint path' },
        { status: 400 }
      );
    }

    const endpointPath = validPath.join('/');

    const response = await fetch(`${API_URL}/api/endpoints/${endpointPath}`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Endpoint not found' },
        { status: response.status }
      );
    }

    const raw: RawEndpointResponse = await response.json();

    // Transform metadata objects into items array
    const allMetadata = {
      ...raw.metadata.oldMetadata,
      ...raw.metadata.newMetadata,
    };

    const items = Object.entries(allMetadata).map(([id, item]) => {
      const parsed = parseOriginalText(item.originalText);
      // Extract timestamp from parsed data if available
      const timestamp = parsed.raw?.timestamp as string | undefined;
      return {
        id,
        summary: item.summary,
        title: parsed.title,
        fields: parsed.fields,
        parsedData: parsed.raw,
        entities: item.entities || [],
        filePath: item.filePath,
        fileType: item.fileType,
        originalText: item.originalText,
        createdAt: item.createdAt || timestamp,
        updatedAt: item.updatedAt,
      };
    });

    return NextResponse.json({
      path: raw.endpoint.path.replace(/^\//, ''),
      name: formatName(raw.endpoint.slug),
      category: raw.endpoint.category,
      items,
    });
  } catch (error) {
    console.error('Endpoints API error:', error);
    return NextResponse.json(
      { error: 'Failed to connect to Endpoints API' },
      { status: 500 }
    );
  }
}
