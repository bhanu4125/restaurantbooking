import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus, Users } from 'lucide-react';
import QrCheckInBar from '../../components/admin/QrCheckInBar.jsx';
import WalkInModal from '../../components/admin/WalkInModal.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available', badge: 'success', chip: 'border-sage bg-sage/10 text-sage' },
  { value: 'reserved', label: 'Reserved', badge: 'warning', chip: 'border-amber bg-amber/10 text-amber' },
  { value: 'occupied', label: 'Seated', badge: 'burgundy', chip: 'border-burgundy bg-burgundy text-cream' },
  { value: 'cleaning', label: 'Cleaning', badge: 'neutral', chip: 'border-ink/20 bg-cream-deep text-ink-muted' },
];

const ZONE_QUADRANTS = [
  { name: 'Intimate Dining', x: 2, y: 2, w: 47, h: 47 },
  { name: 'Private Events', x: 51, y: 2, w: 47, h: 47 },
  { name: 'Curated Wine Cellar', x: 2, y: 51, w: 47, h: 47 },
  { name: 'Seasonal Outdoor Terrace', x: 51, y: 51, w: 47, h: 47 },
];

/**
 * Live Floor Manager (/admin/floor) — hosts click tables to toggle Available,
 * Reserved, Seated (occupied), and Cleaning statuses in real time.
 */
export default function AdminFloorPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [walkInOpen, setWalkInOpen] = useState(false);

  const { data: tables = [], isLoading } = useQuery({
    queryKey: queryKeys.tables,
    queryFn: async () => {
      const response = await api.get('/tables');
      return response.data?.data?.tables ?? [];
    },
    staleTime: 15_000,
  });

  const statusMutation = useMutation({
    mutationFn: ({ tableId, status }) =>
      api.patch(`/tables/${tableId}/status`, { status }),
    onMutate: async ({ tableId, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tables });
      const previous = queryClient.getQueryData(queryKeys.tables);
      queryClient.setQueryData(queryKeys.tables, (old = []) =>
        old.map((t) => (t._id === tableId ? { ...t, status } : t)),
      );
      return { previous };
    },
    onError: (err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.tables, context.previous);
      }
      toast({
        variant: 'error',
        title: 'Status update failed',
        description: err?.message || 'Could not update table status.',
      });
    },
    onSuccess: (_res, { status }) => {
      const label = STATUS_OPTIONS.find((o) => o.value === status)?.label || status;
      toast({
        variant: 'success',
        title: 'Table updated',
        description: `Status changed to ${label}.`,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables });
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
    },
  });

  const selectedTable = tables.find((t) => t._id === selectedTableId) || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ambra-eyebrow">Host &amp; Floor Control</p>
          <h1 className="mt-1 font-display text-4xl uppercase text-ink">Live Floor Manager</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-muted">
          {STATUS_OPTIONS.map((opt) => (
            <Badge key={opt.value} variant={opt.badge} dot>
              {opt.label}
            </Badge>
          ))}
          <button
            type="button"
            onClick={() => setWalkInOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Seat Walk-In
          </button>
        </div>
      </div>

      <QrCheckInBar onCheckedIn={(tableId) => setSelectedTableId(tableId)} />

      {/* Interactive Floor Plan */}
      <div className="ambra-card overflow-hidden">
        {isLoading ? (
          <div className="h-[420px] animate-pulse bg-cream-deep" />
        ) : (
          <div className="overflow-x-auto">
            <div className="relative aspect-[16/10] min-h-[380px] min-w-[640px] w-full bg-cream-light">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {ZONE_QUADRANTS.map((quad) => (
                  <rect
                    key={quad.name}
                    x={quad.x}
                    y={quad.y}
                    width={quad.w}
                    height={quad.h}
                    rx="2"
                    fill="#FAF8F5"
                    stroke="#E5DFD5"
                    strokeWidth="0.35"
                  />
                ))}
              </svg>

              {ZONE_QUADRANTS.map((quad) => (
                <span
                  key={quad.name}
                  style={{ left: `${quad.x + 2}%`, top: `${quad.y + 2}%` }}
                  className="pointer-events-none absolute text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft"
                >
                  {quad.name}
                </span>
              ))}

              {tables.map((table) => {
                const isSelected = table._id === selectedTableId;
                const statusMeta =
                  STATUS_OPTIONS.find((o) => o.value === table.status) || STATUS_OPTIONS[0];
                return (
                  <button
                    key={table._id}
                    type="button"
                    onClick={() => setSelectedTableId(table._id)}
                    style={{
                      left: `${table.x}%`,
                      top: `${table.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    aria-label={`Table ${table.tableNumber}, ${statusMeta.label}`}
                    className={cn(
                      'absolute flex min-w-[54px] flex-col items-center rounded-xl border px-2.5 py-1.5 text-center transition',
                      statusMeta.chip,
                      isSelected && 'ring-4 ring-burgundy/30 scale-105 z-20',
                    )}
                  >
                    <span className="text-xs font-extrabold">{table.tableNumber}</span>
                    <span className="flex items-center gap-0.5 text-[9px] font-semibold opacity-80">
                      <Users className="h-2.5 w-2.5" aria-hidden="true" />
                      {table.capacity}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Table Status Control Bar */}
        <div className="border-t border-hairline bg-cream px-5 py-4">
          {selectedTable ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-display text-2xl text-ink">
                  {selectedTable.tableNumber} &middot; {selectedTable.zone}
                </p>
                <p className="text-xs text-ink-muted">
                  Seats {selectedTable.capacity} &middot; {selectedTable.shape}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const active = selectedTable.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={statusMutation.isPending}
                      onClick={() =>
                        statusMutation.mutate({
                          tableId: selectedTable._id,
                          status: opt.value,
                        })
                      }
                      className={cn(
                        'rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] transition',
                        active
                          ? 'border-burgundy bg-burgundy text-cream'
                          : 'border-hairline bg-white text-ink hover:border-burgundy',
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">
              Click any table on the floor plan to toggle its live status.
            </p>
          )}
        </div>
      </div>

      <WalkInModal isOpen={walkInOpen} onClose={() => setWalkInOpen(false)} />
    </div>
  );
}
