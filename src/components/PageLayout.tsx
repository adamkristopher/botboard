'use client';

import Sidebar from './Sidebar';

interface PageLayoutProps {
  children: React.ReactNode;
}

export default function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="min-h-screen p-6">
      <div className="dashboard-layout">
        <main className="dashboard-main">
          {children}
        </main>
        <Sidebar />
      </div>
    </div>
  );
}
