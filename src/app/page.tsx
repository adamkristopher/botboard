'use client';

import { useState, useEffect } from 'react';
import TabNavigation from '@/components/TabNavigation';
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
  totalEndpoints: number;
}

export default function Dashboard() {
  const [tree, setTree] = useState<TreeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab] = useState('home');

  useEffect(() => {
    fetch('/api/endpoints/tree')
      .then(res => res.ok ? res.json() : null)
      .then((data: TreeResponse | null) => {
        setTree(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Home shows all *-ram index endpoints (cc-ram, mags-ram, claw-ram, etc.)
  const homeEndpoints = tree?.categories
    .filter(c => c.name.toLowerCase().endsWith('ram') && !c.name.toLowerCase().includes('david'))
    .flatMap(c => c.endpoints.filter(e => e.path.endsWith('/index'))) || [];

  if (loading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div style={{ color: 'var(--text-muted)' }}>Loading...</div>
      </div>
    );
  }

  const tabs = [{ id: 'home', label: 'Home' }];

  return (
    <PageLayout>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
          BotBoard
        </h1>
        <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={() => {}} />
      </header>

      {homeEndpoints.length === 0 ? (
        <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
          {tree ? 'No endpoints found' : 'Failed to load endpoints. Check your API key.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {homeEndpoints.map(endpoint => (
            <EndpointWidget
              key={endpoint.path}
              path={endpoint.path}
              name={endpoint.name}
              compact={true}
            />
          ))}
        </div>
      )}
    </PageLayout>
  );
}
