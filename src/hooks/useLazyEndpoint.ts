'use client';

import { useState, useEffect, useRef, RefObject } from 'react';

interface EndpointDataItem {
  id: string;
  summary?: string;
  title?: string;
  fields?: Array<{ key: string; label: string; value: unknown }>;
  parsedData?: Record<string, unknown> | null;
  entities?: Array<{ name: string; role?: string; type?: string }> | string[];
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
}

interface UseLazyEndpointResult {
  ref: RefObject<HTMLDivElement | null>;
  data: EndpointDetails | null;
  loading: boolean;
  error: string | null;
}

export function useLazyEndpoint(path: string | null): UseLazyEndpointResult {
  const [data, setData] = useState<EndpointDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const fetched = useRef(false);

  useEffect(() => {
    // Reset if path changes
    fetched.current = false;
    setData(null);
    setError(null);
  }, [path]);

  useEffect(() => {
    if (!path) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !fetched.current) {
          fetched.current = true;
          setLoading(true);
          setError(null);

          fetch(`/api/endpoints/${path}`)
            .then(res => {
              if (!res.ok) throw new Error('Failed to load endpoint');
              return res.json();
            })
            .then(setData)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
        }
      },
      { rootMargin: '100px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [path]);

  return { ref, data, loading, error };
}
