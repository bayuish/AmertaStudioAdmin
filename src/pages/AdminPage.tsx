import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminDashboard } from '../features/admin/AdminDashboard';
import { type AdminTab } from '../features/admin/components/AdminSidebar';
import { useModalStore } from '../stores/useModalStore';

/**
 * Maps URL slugs to AdminTab identifiers.
 * Supports case-insensitivity, spaces, and hyphens.
 */
export const pathToTab = (page?: string, subpage?: string): AdminTab => {
  if (!page) return 'overview';
  const p = decodeURIComponent(page).toLowerCase().trim().replace(/[\s_]+/g, '-');
  const s = subpage ? decodeURIComponent(subpage).toLowerCase().trim().replace(/[\s_]+/g, '-') : '';

  // Direct main pages
  if (p === 'dashboard' || p === 'overview' || p === 'ikhtisar' || p === 'omset') return 'overview';
  if (p === 'device-monitoring' || p === 'device' || p === 'hardware' || p === 'monitoring' || p === 'telemetry') return 'hardware';
  if (p === 'customers' || p === 'pelanggan' || p === 'data-pelanggan') return 'customers';
  if (p === 'print-history' || p === 'riwayat-cetak' || p === 'cetak' || p === 'prints') return 'print_history';
  if (p === 'settings' || p === 'pengaturan') return 'settings';

  // Subpages for CMS / Builder (e.g. /admin/builder/frames or /admin/builder/layout)
  if (p === 'builder' || p === 'cms' || p === 'ui' || p === 'manajemen-ui') {
    if (s === 'frames' || s === 'frame') return 'builder_frames';
    if (s === 'layout' || s === 'alur') return 'builder_layout';
    if (s === 'filters' || s === 'filter') return 'builder_filters';
    if (s === 'branding' || s === 'masthead' || s === 'teks') return 'builder_branding';
    if (s === 'packages' || s === 'paket' || s === 'harga') return 'builder_packages';
    return 'builder_frames';
  }

  // Direct short routes (e.g. /admin/frames, /admin/filters)
  if (p === 'frames' || p === 'frame') return 'builder_frames';
  if (p === 'layout' || p === 'alur') return 'builder_layout';
  if (p === 'filters' || p === 'filter') return 'builder_filters';
  if (p === 'branding' || p === 'masthead') return 'builder_branding';
  if (p === 'packages' || p === 'paket' || p === 'harga') return 'builder_packages';

  return 'overview';
};

/**
 * Maps AdminTab back to standard clean URL paths.
 */
export const tabToPath = (tab: AdminTab): string => {
  switch (tab) {
    case 'overview':
      return '/admin/dashboard';
    case 'hardware':
      return '/admin/device-monitoring';
    case 'customers':
      return '/admin/customers';
    case 'print_history':
      return '/admin/print-history';
    case 'builder_frames':
      return '/admin/builder/frames';
    case 'builder_layout':
      return '/admin/builder/layout';
    case 'builder_filters':
      return '/admin/builder/filters';
    case 'builder_branding':
      return '/admin/builder/branding';
    case 'builder_packages':
      return '/admin/builder/packages';
    case 'settings':
      return '/admin/settings';
    default:
      return '/admin/dashboard';
  }
};

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { page, subpage } = useParams<{ page?: string; subpage?: string }>();
  const { alert } = useModalStore();

  // Determine active tab from URL path parameters
  const currentTab = useMemo(() => {
    return pathToTab(page, subpage);
  }, [page, subpage]);

  const handleSelectTab = (newTab: AdminTab) => {
    const targetPath = tabToPath(newTab);
    navigate(targetPath);
  };

  const handleReturnToBooth = () => {
    const boothUrl = import.meta.env.VITE_BOOTH_URL;
    if (boothUrl) {
      window.open(boothUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    alert({
      title: 'Panel Admin Standalone',
      message: 'Aplikasi ini berjalan sebagai panel Admin terpisah untuk Amerta Studio Booth. Atur VITE_BOOTH_URL di .env jika ingin membuka layar Customer Booth secara langsung.',
      type: 'info'
    });
  };

  return (
    <AdminDashboard 
      activeTab={currentTab}
      onSelectTab={handleSelectTab}
      onReturnToBooth={handleReturnToBooth} 
    />
  );
};
