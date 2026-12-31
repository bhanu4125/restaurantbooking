import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  CalendarDays,
  Clock,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareHeart,
  UtensilsCrossed,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useRealtimeTables } from '../../hooks/useRealtimeTables.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

const NAV_ITEMS = [
  { to: '/admin', end: true, label: 'Overview', icon: BarChart3 },
  { to: '/admin/floor', label: 'Live Floor', icon: LayoutGrid },
  { to: '/admin/reservations', label: 'Reservations', icon: CalendarDays },
  { to: '/admin/waitlist', label: 'Waitlist Queue', icon: Clock },
  { to: '/admin/menu', label: 'Menu CRUD', icon: UtensilsCrossed },
  { to: '/admin/inquiries', label: 'Events & Reviews', icon: MessageSquareHeart },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

/**
 * Editorial /admin Dashboard Shell with sidebar navigation, live Socket.IO
 * connection badge, and quick KPI header.
 */
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { connected, status } = useRealtimeTables({ enabled: true });

  const { data: analytics } = useQuery({
    queryKey: [...queryKeys.analytics, 'kpi'],
    queryFn: async () => {
      const response = await api.get('/admin/analytics', { params: { days: 7 } });
      return response.data?.data?.analytics ?? null;
    },
    staleTime: 60_000,
  });

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const kpis = [
    {
      label: '7-Day Covers',
      value: analytics?.summary?.totalCovers ?? '—',
    },
    {
      label: 'Total Bookings',
      value: analytics?.summary?.totalReservations ?? '—',
    },
    {
      label: 'Active Tables',
      value: analytics?.summary?.activeTables ?? 16,
    },
    {
      label: 'Guest Rating',
      value: analytics?.reviews?.averageRating
        ? `${Number(analytics.reviews.averageRating).toFixed(1)}/5`
        : '4.8/5',
    },
  ];

  const navContent = (
    <div className="flex h-full flex-col justify-between p-6">
      <div>
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="font-display text-3xl tracking-[0.12em] text-burgundy"
          >
            AMBRA
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-full p-1.5 text-ink-muted hover:bg-cream-deep lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-ink-soft">
          Atelier Operations
        </p>

        <nav aria-label="Admin navigation" className="mt-8 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition',
                    isActive
                      ? 'bg-burgundy text-cream shadow-sm'
                      : 'text-ink-muted hover:bg-cream-deep hover:text-ink',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4 border-t border-hairline pt-5">
        <div className="text-xs">
          <p className="font-bold text-ink">{user?.name || 'Administrator'}</p>
          <p className="text-[11px] uppercase tracking-[0.14em] text-burgundy">
            {user?.role || 'admin'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-hairline bg-cream-light lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-cream-light shadow-editorial">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top KPI & Live Socket Header */}
        <header className="border-b border-hairline bg-cream-light/90 px-5 py-4 backdrop-blur sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft">
                  Command Center
                </p>
                <p className="font-display text-xl uppercase text-ink">AMBRA Operations</p>
              </div>
            </div>

            {/* Live Socket.IO Indicator */}
            <div
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]',
                connected
                  ? 'border-sage/30 bg-sage/10 text-sage'
                  : 'border-amber/30 bg-amber/10 text-amber',
              )}
              title={`Socket.IO status: ${status}`}
            >
              {connected ? (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{connected ? 'Live Sync' : status}</span>
            </div>
          </div>

          {/* Quick KPI Strip */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-hairline bg-cream px-4 py-2.5"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                  {kpi.label}
                </p>
                <p className="mt-0.5 font-display text-2xl text-ink">{kpi.value}</p>
              </div>
            ))}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
