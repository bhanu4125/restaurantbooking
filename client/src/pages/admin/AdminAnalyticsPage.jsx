import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';
import { downloadCsv } from '../../utils/csvExport.js';

const WINDOWS = [7, 14, 30];
const ZONE_COLORS = ['#7A1C1C', '#B08D57', '#3F6B4F', '#181615'];

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/**
 * Analytics Overview (/admin/analytics) — Recharts Daily Covers & Reservations
 * Area Chart (Peak Hours & Zone Occupancy charts added in PR 85).
 */
export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(14);

  const { data: analytics, isLoading } = useQuery({
    queryKey: [...queryKeys.analytics, { days }],
    queryFn: async () => {
      const response = await api.get('/admin/analytics', { params: { days } });
      return response.data?.data?.analytics ?? null;
    },
    staleTime: 60_000,
  });

  const dailySeries = analytics?.dailyCovers || [];
  const peakHours = analytics?.peakHours || [];
  const zoneOccupancy = analytics?.zoneOccupancy || [];
  const summary = analytics?.summary || {};
  const preOrderRevenue = analytics?.preOrders?.estimatedRevenue ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ambra-eyebrow">Performance</p>
          <h1 className="mt-1 font-display text-4xl uppercase text-ink">Analytics Overview</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Analytics time window">
          {WINDOWS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setDays(w)}
              className={cn(
                'rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] transition',
                days === w
                  ? 'border-burgundy bg-burgundy text-cream'
                  : 'border-hairline bg-white text-ink-muted hover:border-burgundy',
              )}
            >
              {w} Days
            </button>
          ))}
          <button
            type="button"
            disabled={dailySeries.length === 0}
            onClick={() =>
              downloadCsv({
                filename: `ambra-analytics-${days}d-${new Date().toISOString().slice(0, 10)}.csv`,
                headers: [
                  { key: 'date', label: 'Date' },
                  { key: 'dayOfWeek', label: 'Day' },
                  { key: 'covers', label: 'Covers' },
                  { key: 'reservations', label: 'Bookings' },
                  { key: 'cancelled', label: 'Cancelled' },
                  { key: 'noShow', label: 'No-Show' },
                ],
                rows: dailySeries,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="ambra-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
            Total Covers
          </p>
          <p className="mt-1 font-display text-3xl text-ink">{summary.totalCovers ?? 0}</p>
        </div>
        <div className="ambra-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
            Reservations
          </p>
          <p className="mt-1 font-display text-3xl text-ink">{summary.totalReservations ?? 0}</p>
        </div>
        <div className="ambra-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
            Pre-Order Revenue
          </p>
          <p className="mt-1 font-display text-3xl text-burgundy">
            {currencyFormatter.format(preOrderRevenue)}
          </p>
        </div>
        <div className="ambra-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
            Avg Party Size
          </p>
          <p className="mt-1 font-display text-3xl text-ink">{summary.averagePartySize ?? '—'}</p>
        </div>
      </div>

      {/* Daily Covers & Reservations Area Chart */}
      <section className="ambra-card p-6">
        <div className="mb-4">
          <p className="ambra-eyebrow">Service Volume</p>
          <h2 className="mt-1 font-display text-2xl uppercase text-ink">
            Daily Covers &amp; Bookings
          </h2>
        </div>

        {isLoading ? (
          <div className="h-72 animate-pulse rounded-2xl bg-cream-deep" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="ambraCoversGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7A1C1C" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7A1C1C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD5" />
                <XAxis dataKey="dayLabel" tick={{ fontSize: 11, fill: '#6B645D' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6B645D' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF8F5',
                    borderColor: '#E5DFD5',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="covers"
                  name="Covers"
                  stroke="#7A1C1C"
                  strokeWidth={2.5}
                  fill="url(#ambraCoversGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="reservations"
                  name="Bookings"
                  stroke="#B08D57"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Peak Dining Hours Bar Chart + Zone Occupancy Donut Chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="ambra-card p-6">
          <div className="mb-4">
            <p className="ambra-eyebrow">Seating Demand</p>
            <h2 className="mt-1 font-display text-2xl uppercase text-ink">Peak Dining Hours</h2>
          </div>

          {isLoading ? (
            <div className="h-64 animate-pulse rounded-2xl bg-cream-deep" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peakHours} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD5" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#6B645D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B645D' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FAF8F5',
                      borderColor: '#E5DFD5',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="covers" name="Covers" fill="#7A1C1C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="ambra-card p-6">
          <div className="mb-4">
            <p className="ambra-eyebrow">Room Mix</p>
            <h2 className="mt-1 font-display text-2xl uppercase text-ink">
              Dining Zone Occupancy
            </h2>
          </div>

          {isLoading ? (
            <div className="h-64 animate-pulse rounded-2xl bg-cream-deep" />
          ) : (
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={zoneOccupancy}
                      dataKey="covers"
                      nameKey="zone"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {zoneOccupancy.map((entry, idx) => (
                        <Cell
                          key={entry.zone}
                          fill={ZONE_COLORS[idx % ZONE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF8F5',
                        borderColor: '#E5DFD5',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="space-y-2.5 text-xs">
                {zoneOccupancy.map((z, idx) => (
                  <li key={z.zone} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-ink">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: ZONE_COLORS[idx % ZONE_COLORS.length] }}
                      />
                      <span className="truncate font-semibold">{z.zone}</span>
                    </span>
                    <span className="font-bold text-ink-muted">{z.occupancyRate}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
