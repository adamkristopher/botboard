'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ErrorFallback from './ErrorFallback';

interface EndpointCategory {
  name: string;
  endpoints: { path: string; name: string }[];
}

interface TreeResponse {
  categories: EndpointCategory[];
}

export default function Sidebar() {
  const [categories, setCategories] = useState<EndpointCategory[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(() => {
    setError(null);
    fetch('/api/endpoints/tree')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load categories');
        return res.json();
      })
      .then((data: TreeResponse | null) => {
        if (data?.categories) {
          setCategories(data.categories);
        }
      })
      .catch(err => {
        setError(err.message || 'Failed to load categories');
      });
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  if (error) {
    return (
      <aside className="dashboard-sidebar">
        <div className="sidebar-widget">
          <div className="sidebar-widget-header">Endpoints</div>
          <ErrorFallback message={error} onRetry={fetchCategories} />
        </div>
      </aside>
    );
  }

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-widget">
        <div className="sidebar-widget-header">Endpoints</div>
        <ul className="sidebar-list">
          {categories.map(category => (
            <li key={category.name}>
              <Link
                href={`/category/${category.name.toLowerCase().replace(/ /g, '-')}`}
                className="sidebar-link"
              >
                <span>{category.name}</span>
                <span className="sidebar-count">{category.endpoints.length}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
