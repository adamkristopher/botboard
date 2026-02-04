/**
 * Endpoints API Client
 * https://endpoints.work/docs/api
 */

const API_URL = process.env.ENDPOINTS_API_URL || 'https://endpoints.work';
const API_KEY = process.env.ENDPOINTS_API_KEY || '';

interface EndpointCategory {
  name: string;
  endpoints: EndpointItem[];
}

interface EndpointItem {
  path: string;
  name: string;
  itemCount?: number;
  updatedAt?: string;
}

interface EndpointDetails {
  path: string;
  name: string;
  items: EndpointDataItem[];
  metadata?: Record<string, unknown>;
}

interface EndpointDataItem {
  id: string;
  summary?: string;
  entities?: string[];
  filePath?: string | null;
  fileType?: string;
  originalText?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface TreeResponse {
  categories: EndpointCategory[];
  totalEndpoints: number;
}

async function fetchEndpoints(path: string): Promise<Response> {
  const url = `${API_URL}/api${path}`;
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  return response;
}

/**
 * Get the full endpoint tree
 */
export async function getEndpointsTree(): Promise<TreeResponse | null> {
  try {
    const response = await fetchEndpoints('/endpoints/tree');
    if (!response.ok) return null;
    return response.json();
  } catch (error) {
    console.error('Failed to fetch endpoints tree:', error);
    return null;
  }
}

/**
 * Get details for a specific endpoint
 */
export async function getEndpoint(path: string): Promise<EndpointDetails | null> {
  try {
    const response = await fetchEndpoints(`/endpoints/${path}`);
    if (!response.ok) return null;
    return response.json();
  } catch (error) {
    console.error(`Failed to fetch endpoint ${path}:`, error);
    return null;
  }
}

/**
 * Get all endpoints in a category
 */
export async function getCategory(categoryName: string): Promise<EndpointItem[]> {
  const tree = await getEndpointsTree();
  if (!tree) return [];

  const category = tree.categories.find(c => c.name === categoryName);
  return category?.endpoints || [];
}

export type { EndpointCategory, EndpointItem, EndpointDetails, EndpointDataItem, TreeResponse };
