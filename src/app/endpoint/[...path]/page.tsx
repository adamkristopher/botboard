'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import PageLayout from '@/components/PageLayout';

interface Entity {
  name: string;
  role?: string;
  type?: string;
}

interface ParsedField {
  key: string;
  label: string;
  value: unknown;
}

interface EndpointDataItem {
  id: string;
  summary?: string;
  title?: string;
  fields?: ParsedField[];
  parsedData?: Record<string, unknown> | null;
  entities?: Entity[] | string[];
  filePath?: string | null;
  fileType?: string;
  originalText?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface EndpointDetails {
  path: string;
  name: string;
  items?: EndpointDataItem[];
  [key: string]: unknown;
}

function getEntityName(entity: Entity | string): string {
  return typeof entity === 'string' ? entity : entity.name;
}

function formatValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
}

function isLongValue(value: unknown): boolean {
  const str = formatValue(value);
  return str.length > 100 || str.includes('\n');
}

const ITEMS_PER_PAGE = 20;

export default function EndpointPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = use(params);
  const endpointPath = path.join('/');

  const [endpoint, setEndpoint] = useState<EndpointDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetch(`/api/endpoints/${endpointPath}`)
      .then(res => {
        if (!res.ok) throw new Error('Endpoint not found');
        return res.json();
      })
      .then((data: EndpointDetails) => {
        setEndpoint(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [endpointPath]);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center py-12">
          <div style={{ color: 'var(--text-muted)' }}>Loading...</div>
        </div>
      </PageLayout>
    );
  }

  if (error || !endpoint) {
    return (
      <PageLayout>
        <Link href="/" className="back-link mb-4 inline-block">← Back to Dashboard</Link>
        <div className="text-center py-12" style={{ color: 'var(--level-error)' }}>
          {error || 'Endpoint not found'}
        </div>
      </PageLayout>
    );
  }

  const items = endpoint.items || [];
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  const paginatedItems = items.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE);

  return (
    <PageLayout>
      <header className="mb-6">
        <Link href="/" className="back-link mb-2 inline-block">← Back to Dashboard</Link>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {endpoint.name || endpointPath}
          </h1>
          <span
            className="text-sm font-medium px-2 py-0.5 rounded-full"
            style={{ background: 'var(--teal-bright)', color: 'var(--teal-dark)' }}
          >
            {items.length} items
          </span>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          /{endpoint.path || endpointPath}
        </p>
      </header>

      <div className="space-y-6">
        {paginatedItems.map((item, index) => {
          const itemId = item.id || String(index);

          return (
            <div
              key={itemId}
              className="rounded-lg overflow-hidden"
              style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
            >
              {/* Item header with title */}
              <div
                className="p-4"
                style={{ background: 'var(--blue-gray)', borderBottom: '1px solid var(--border)' }}
              >
                <div className="font-medium text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
                  {item.title || item.summary || 'Item'}
                </div>

                {/* Entity tags */}
                {item.entities && item.entities.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.entities.map((entity, i) => (
                      <span key={i} className="entity-tag">
                        {getEntityName(entity)}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Parsed fields */}
              {item.fields && item.fields.length > 0 && (
                <div className="p-4 space-y-4">
                  {item.fields.map((field, i) => (
                    <div key={i}>
                      <div
                        className="text-xs font-semibold uppercase tracking-wide mb-1"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {field.label}
                      </div>
                      {isLongValue(field.value) ? (
                        <div
                          className="text-sm font-mono whitespace-pre-wrap p-3 rounded"
                          style={{ background: 'var(--cream)', color: 'var(--text-secondary)' }}
                        >
                          {formatValue(field.value)}
                        </div>
                      ) : (
                        <div className="text-sm" style={{ color: 'var(--text-primary)' }}>
                          {formatValue(field.value)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Fallback: show summary if no parsed fields */}
              {(!item.fields || item.fields.length === 0) && item.summary && (
                <div className="p-4">
                  <div className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    {item.summary}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {items.length === 0 && (
          <div
            className="rounded-lg p-6 text-center"
            style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
          >
            <p style={{ color: 'var(--text-muted)' }}>No items in this endpoint</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-4 py-2 rounded font-medium"
            style={{
              background: page === 0 ? 'var(--bg-tertiary)' : 'var(--teal)',
              color: page === 0 ? 'var(--text-muted)' : 'var(--text-light)',
              cursor: page === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Previous
          </button>
          <span style={{ color: 'var(--text-muted)' }}>
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 rounded font-medium"
            style={{
              background: page >= totalPages - 1 ? 'var(--bg-tertiary)' : 'var(--teal)',
              color: page >= totalPages - 1 ? 'var(--text-muted)' : 'var(--text-light)',
              cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
            }}
          >
            Next
          </button>
        </div>
      )}
    </PageLayout>
  );
}
