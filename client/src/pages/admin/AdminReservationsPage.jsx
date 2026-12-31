import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, RotateCcw, Search } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { downloadCsv } from '../../utils/csvExport.js';

const ZONES = [
  'All Zones',
  'Intimate Dining',
  'Private Events',
  'Curated Wine Cellar',
  'Seasonal Outdoor Terrace',
];

const STATUSES = ['all', 'pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no-show'];

const STATUS_BADGE = {
  confirmed: 'success',
  pending: 'warning',
  seated: 'burgundy',
  completed: 'neutral',
  cancelled: 'danger',
  'no-show': 'danger',
};

const ACTIONS = [
  { status: 'confirmed', label: 'Confirm' },
  { status: 'seated', label: 'Seat' },
  { status: 'completed', label: 'Complete' },
  { status: 'cancelled', label: 'Cancel' },
  { status: 'no-show', label: 'No-Show' },
];

/**
 * Reservations Manager (/admin/reservations) — filterable table by date,
 * dining zone, status, and search with inline status actions.
 */
export default function AdminReservationsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [dateFilter, setDateFilter] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All Zones');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const queryParams = useMemo(() => {
    const params = { limit: 100 };
    if (dateFilter) params.date = dateFilter;
    if (statusFilter !== 'all') params.status = statusFilter;
    if (search.trim()) params.search = search.trim();
    return params;
  }, [dateFilter, statusFilter, search]);

  const { data: reservations = [], isLoading } = useQuery({
    queryKey: [...queryKeys.reservations, 'admin', queryParams],
    queryFn: async () => {
      const response = await api.get('/reservations', { params: queryParams });
      return response.data?.data?.reservations ?? [];
    },
    staleTime: 20_000,
  });

  const filtered = useMemo(() => {
    if (zoneFilter === 'All Zones') return reservations;
    return reservations.filter((r) => r.tableId?.zone === zoneFilter);
  }, [reservations, zoneFilter]);

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/reservations/${id}/status`, { status }),
    onSuccess: (_res, { status }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables });
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
      toast({
        variant: 'success',
        title: 'Reservation updated',
        description: `Status set to ${status}.`,
      });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Update failed',
        description: err?.message || 'Unable to update reservation status.',
      });
    },
  });

  const clearFilters = () => {
    setDateFilter('');
    setZoneFilter('All Zones');
    setStatusFilter('all');
    setSearch('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ambra-eyebrow">Service Ledger</p>
          <h1 className="mt-1 font-display text-4xl uppercase text-ink">Reservations Manager</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() =>
              downloadCsv({
                filename: `ambra-reservations-${new Date().toISOString().slice(0, 10)}.csv`,
                headers: [
                  { key: 'confirmationCode', label: 'Code' },
                  { key: 'guestName', label: 'Guest' },
                  { key: 'guestEmail', label: 'Email' },
                  { key: 'partySize', label: 'Party Size' },
                  { key: 'date', label: 'Date' },
                  { key: 'timeSlot', label: 'Time Slot' },
                  { key: 'table', label: 'Table' },
                  { key: 'zone', label: 'Zone' },
                  { key: 'status', label: 'Status' },
                ],
                rows: filtered.map((r) => ({
                  confirmationCode: r.confirmationCode,
                  guestName: r.guestName,
                  guestEmail: r.guestEmail,
                  partySize: r.partySize,
                  date: String(r.date || '').slice(0, 10),
                  timeSlot: r.timeSlot,
                  table: r.tableId?.tableNumber || '',
                  zone: r.tableId?.zone || '',
                  status: r.status,
                })),
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>

          {(dateFilter || zoneFilter !== 'All Zones' || statusFilter !== 'all' || search) && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-burgundy"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="ambra-card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="ar-search" className="ambra-label">
            Search Guest / Code
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
              aria-hidden="true"
            />
            <input
              id="ar-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="AMB-2001 or name"
              className="ambra-input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ar-date" className="ambra-label">
            Date
          </label>
          <input
            id="ar-date"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="ambra-input"
          />
        </div>

        <div>
          <label htmlFor="ar-zone" className="ambra-label">
            Dining Zone
          </label>
          <select
            id="ar-zone"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="ambra-input"
          >
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ar-status" className="ambra-label">
            Status
          </label>
          <select
            id="ar-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ambra-input capitalize"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All Statuses' : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="ambra-card overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-cream-deep" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-muted">
            No reservations match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-hairline bg-cream-deep/60 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Guest</th>
                  <th className="px-5 py-3.5">Date &amp; Slot</th>
                  <th className="px-5 py-3.5">Table / Zone</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filtered.map((res) => (
                  <tr key={res._id} className="hover:bg-cream-deep/30">
                    <td className="px-5 py-4 font-display text-lg text-burgundy">
                      {res.confirmationCode}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{res.guestName}</p>
                      <p className="text-xs text-ink-muted">
                        {res.partySize} {res.partySize === 1 ? 'guest' : 'guests'} &middot;{' '}
                        {res.guestEmail}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-ink">
                      {String(res.date || '').slice(0, 10)}
                      <span className="block font-normal text-ink-muted">{res.timeSlot}</span>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span className="font-semibold text-ink">
                        {res.tableId?.tableNumber || '—'}
                      </span>
                      <span className="block text-ink-muted">{res.tableId?.zone || ''}</span>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={STATUS_BADGE[res.status] || 'neutral'} dot>
                        {res.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {ACTIONS.filter((a) => a.status !== res.status).map((action) => (
                          <button
                            key={action.status}
                            type="button"
                            disabled={statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({ id: res._id, status: action.status })
                            }
                            className="rounded-full border border-hairline bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink transition hover:border-burgundy hover:text-burgundy disabled:opacity-40"
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
