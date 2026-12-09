import React from 'react';
import type { Metadata } from 'next';
import AdminDashboardClient from '@/src/components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Console & Real-Time Asset Manager | Chop Express',
  description: 'Restricted Chop Express website, media asset, menu, and CRM management dashboard.',
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = 'force-dynamic';

interface AdminRouteProps {
  params: Promise<{ section?: string[] }>;
}

export default async function AdminCatchAllPage({ params }: AdminRouteProps) {
  const { section } = await params;
  const firstSegment = section && section.length > 0 ? section[0].toLowerCase() : 'overview';
  return <AdminDashboardClient initialSection={firstSegment} />;
}
