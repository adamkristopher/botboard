'use client';

import Link from 'next/link';
import { useLazyEndpoint } from '@/hooks/useLazyEndpoint';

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
  entities?: Entity[] | string[];
  originalText?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface EndpointWidgetProps {
  path: string;
  name: string;
  items?: EndpointDataItem[];
  compact?: boolean;
}

function getItemSummary(item: EndpointDataItem): string {
  // Check for summary field first, then brief (mags uses brief sometimes)
  const summaryField = item.fields?.find(f => f.key === 'summary');
  if (summaryField && typeof summaryField.value === 'string') {
    return summaryField.value;
  }
  const briefField = item.fields?.find(f => f.key === 'brief');
  if (briefField && typeof briefField.value === 'string') {
    return briefField.value;
  }
  return item.title || item.summary || '—';
}

function getItemSlug(item: EndpointDataItem): string | null {
  // Check path field first (mags-ram uses full paths like "mags-drive/hourly-...")
  const pathField = item.fields?.find(f => f.key === 'path');
  if (pathField && typeof pathField.value === 'string') {
    const path = pathField.value.replace(/^\//, ''); // Remove leading slash if present
    if (path.includes('/')) {
      return path;
    }
  }
  // Fall back to slug field (cc-ram uses slugs like "cc-drive/topic-name")
  const slugField = item.fields?.find(f => f.key === 'slug');
  if (slugField && typeof slugField.value === 'string') {
    return slugField.value;
  }
  return null;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

function sortByDate(items: EndpointDataItem[]): EndpointDataItem[] {
  const hasAnyDate = items.some(item => item.createdAt || item.updatedAt);
  if (!hasAnyDate) {
    // No dates available, reverse to show newest (last added) first
    return [...items].reverse();
  }
  return [...items].sort((a, b) => {
    const dateA = a.createdAt || a.updatedAt || '';
    const dateB = b.createdAt || b.updatedAt || '';
    return dateB.localeCompare(dateA);
  });
}

export default function EndpointWidget({ path, name, items: providedItems, compact }: EndpointWidgetProps) {
  // Use lazy loading if items not provided
  const { ref, data, loading, error } = useLazyEndpoint(providedItems ? null : path);
  const items = providedItems || data?.items || [];
  const sortedItems = sortByDate(items);
  const displayItems = compact ? sortedItems : sortedItems.slice(0, 3);

  // Show loading skeleton when lazy loading
  if (!providedItems && loading) {
    return (
      <div ref={ref} className="widget-card">
        <div className="widget-header">
          <span className="widget-title">{name}</span>
          <span className="widget-count">...</span>
        </div>
        <div className="widget-body">
          <div className="text-sm animate-pulse" style={{ color: 'var(--text-muted)' }}>
            Loading...
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (!providedItems && error) {
    return (
      <div ref={ref} className="widget-card">
        <div className="widget-header">
          <span className="widget-title">{name}</span>
        </div>
        <div className="widget-body">
          <div className="text-sm" style={{ color: 'var(--level-error)' }}>
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (compact) {
    // Compact mode: card with clickable items linking to their drive entries
    return (
      <div ref={ref} className="widget-card">
        <div className="widget-header">
          <span className="widget-title">{name}</span>
          <span className="widget-count">{items.length}</span>
        </div>

        <div className="widget-body">
          {displayItems.length === 0 ? (
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No items yet
            </div>
          ) : (
            <ul className="compact-list-scroll">
              {displayItems.map((item, index) => {
                const slug = getItemSlug(item);
                const content = (
                  <>
                    <span className="compact-list-summary">{getItemSummary(item)}</span>
                    <span className="compact-list-date">{formatDate(item.createdAt || item.updatedAt)}</span>
                  </>
                );

                return slug ? (
                  <li key={item.id || index}>
                    <Link
                      href={`/endpoint/${slug}`}
                      className="compact-list-item compact-list-link"
                      style={{
                        background: index % 2 === 0 ? 'transparent' : 'var(--bg-tertiary)',
                      }}
                    >
                      {content}
                    </Link>
                  </li>
                ) : (
                  <li
                    key={item.id || index}
                    className="compact-list-item"
                    style={{
                      background: index % 2 === 0 ? 'transparent' : 'var(--bg-tertiary)',
                    }}
                  >
                    {content}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // Full mode: whole card links to endpoint
  return (
    <div ref={ref}>
      <Link href={`/endpoint/${path}`} className="widget-card">
        <div className="widget-header">
          <span className="widget-title">{name}</span>
          <span className="widget-count">{items.length}</span>
        </div>

        <div className="widget-body">
          {displayItems.length === 0 ? (
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No items yet
            </div>
          ) : (
            displayItems.map((item, index) => (
              <div key={item.id || index} className="widget-item">
                <div className="widget-item-summary">
                  {item.title || item.summary || '—'}
                </div>
                {item.fields && item.fields.length > 0 && (
                  <div className="widget-item-meta">
                    {item.fields.slice(0, 4).map((field, i) => (
                      <span key={i} className="entity-tag">
                        {field.label}
                      </span>
                    ))}
                    {item.fields.length > 4 && (
                      <span className="time-ago">+{item.fields.length - 4} more</span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="widget-footer">
          View all →
        </div>
      </Link>
    </div>
  );
}
