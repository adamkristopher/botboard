'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import EndpointWidget from '@/components/EndpointWidget';
import PageLayout from '@/components/PageLayout';

interface EndpointItem {
  path: string;
  name: string;
  itemCount?: number;
  category?: string;
}

interface EndpointCategory {
  name: string;
  endpoints: EndpointItem[];
}

interface TreeResponse {
  categories: EndpointCategory[];
}

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const categoryName = slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const [category, setCategory] = useState<EndpointCategory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/endpoints/tree')
      .then(res => res.ok ? res.json() : null)
      .then((data: TreeResponse | null) => {
        const found = data?.categories.find(c => c.name === categoryName);
        setCategory(found || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [categoryName]);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center py-12">
          <div style={{ color: 'var(--text-muted)' }}>Loading...</div>
        </div>
      </PageLayout>
    );
  }

  if (!category) {
    return (
      <PageLayout>
        <Link href="/" className="back-link mb-4 inline-block">← Back to Dashboard</Link>
        <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
          Category not found
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <header className="mb-6">
        <Link href="/" className="back-link mb-2 inline-block">← Back to Dashboard</Link>
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          {category.name}
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {category.endpoints.length} endpoints
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {category.endpoints.map(endpoint => (
          <EndpointWidget
            key={endpoint.path}
            path={endpoint.path}
            name={endpoint.name}
          />
        ))}
      </div>
    </PageLayout>
  );
}
