import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Info, LayoutGrid, List, Users } from 'lucide-react';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

const ZONE_QUADRANTS = [
  { name: 'Intimate Dining', x: 2, y: 2, w: 47, h: 47 },
  { name: 'Private Events', x: 51, y: 2, w: 47, h: 47 },
  { name: 'Curated Wine Cellar', x: 2, y: 51, w: 47, h: 47 },
  { name: 'Seasonal Outdoor Terrace', x: 51, y: 51, w: 47, h: 47 },
];

const SHAPE_CLASSES = {
  round: 'rounded-full',
  square: 'rounded-xl',
  rectangle: 'rounded-xl px-4',
  booth: 'rounded-2xl px-4',
};

/**
 * Step 2 of /reserve — Interactive Visual Floor Plan rendering all 16 tables
 * across AMBRA's 4 dining zones with real-time Socket.IO status updates,
 * hover tooltips, and seat capacity indicators.
 */
export default function StepFloorPlan({ booking, onSelectTable }) {
  const [hoveredTableId, setHoveredTableId] = useState(null);
  const [viewMode, setViewMode] = useState('map');

  const { data: tables = [], isLoading: loadingTables } = useQuery({
    queryKey: queryKeys.tables,
    queryFn: async () => {
      const response = await api.get('/tables');
      return response.data?.data?.tables ?? [];
    },
    staleTime: 60_000,
  });

  const { data: slotAvailability, isLoading: loadingSlot } = useQuery({
    queryKey: [
      ...queryKeys.availability,
      { date: booking.date, partySize: booking.partySize, timeSlot: booking.timeSlot },
    ],
    queryFn: async () => {
      const response = await api.get('/availability', {
        params: {
          date: booking.date,
          partySize: booking.partySize,
          timeSlot: booking.timeSlot,
        },
      });
      return response.data?.data?.availability ?? null;
    },
    enabled: Boolean(booking.date && booking.timeSlot),
    staleTime: 20_000,
  });

  const availableIds = useMemo(() => {
    const firstSlot = slotAvailability?.slots?.[0];
    const list = firstSlot?.availableTables || [];
    return new Set(list.map((t) => String(t._id)));
  }, [slotAvailability]);

  const hoveredTable = useMemo(
    () => tables.find((t) => String(t._id) === String(hoveredTableId)) || null,
    [tables, hoveredTableId],
  );

  const isLoading = loadingTables || loadingSlot;

  return (
    <div className="space-y-6">
      {/* Legend & live status indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-sage bg-cream-light" />
            Available
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border border-hairline bg-cream-deep opacity-60" />
            Reserved / Unavailable
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-burgundy ring-2 ring-burgundy/25" />
            Selected
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-[11px] font-bold uppercase tracking-[0.16em] text-burgundy sm:inline">
            Live Floor Plan &middot; {booking.timeSlotLabel || booking.timeSlot}
          </span>
          <div
            className="inline-flex rounded-full border border-hairline bg-cream-light p-0.5"
            role="group"
            aria-label="Floor plan view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] transition',
                viewMode === 'map' ? 'bg-burgundy text-cream' : 'text-ink-muted hover:text-ink',
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Map
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] transition',
                viewMode === 'list' ? 'bg-burgundy text-cream' : 'text-ink-muted hover:text-ink',
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              List
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-[420px] animate-pulse rounded-[1.75rem] bg-cream-deep" />
      ) : viewMode === 'list' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {tables.map((table) => {
            const id = String(table._id);
            const isSelected = String(booking.tableId) === id;
            const matchesZone =
              booking.zone === 'All Rooms' || table.zone === booking.zone;
            const isAvailable =
              matchesZone &&
              table.capacity >= booking.partySize &&
              availableIds.has(id);

            return (
              <button
                key={id}
                type="button"
                disabled={!isAvailable}
                onClick={() => onSelectTable(table)}
                aria-pressed={isSelected}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition',
                  isSelected
                    ? 'border-burgundy bg-burgundy text-cream shadow-card'
                    : isAvailable
                      ? 'border-hairline bg-white hover:border-burgundy'
                      : 'cursor-not-allowed border-hairline bg-cream-deep/60 opacity-55',
                )}
              >
                <div>
                  <p className="font-display text-xl">{table.tableNumber}</p>
                  <p className={cn('text-xs', isSelected ? 'text-cream/85' : 'text-ink-muted')}>
                    {table.zone} &middot; {table.shape}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-xs font-bold">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {table.capacity}
                  </span>
                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em]">
                    {isSelected ? 'Selected' : isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-[1.75rem] border border-hairline bg-cream-light shadow-card">
          {/* Scrollable touch-friendly SVG backdrop for narrow screens */}
          <div className="overflow-x-auto touch-pan-x touch-pan-y">
            <div className="relative aspect-[16/11] min-h-[380px] min-w-[600px] w-full sm:min-w-0">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {ZONE_QUADRANTS.map((quad) => {
                const isZoneHighlighted =
                  booking.zone === 'All Rooms' || booking.zone === quad.name;
                return (
                  <g key={quad.name}>
                    <rect
                      x={quad.x}
                      y={quad.y}
                      width={quad.w}
                      height={quad.h}
                      rx="2.5"
                      fill={isZoneHighlighted ? '#FAF8F5' : '#F2EDE5'}
                      stroke="#E5DFD5"
                      strokeWidth="0.35"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Zone labels */}
            {ZONE_QUADRANTS.map((quad) => (
              <span
                key={quad.name}
                style={{ left: `${quad.x + 2}%`, top: `${quad.y + 2}%` }}
                className="pointer-events-none absolute text-[9px] font-bold uppercase tracking-[0.18em] text-ink-soft sm:text-[10px]"
              >
                {quad.name}
              </span>
            ))}

            {/* 16 Interactive Tables */}
            {tables.map((table) => {
              const id = String(table._id);
              const isSelected = String(booking.tableId) === id;
              const matchesZone =
                booking.zone === 'All Rooms' || table.zone === booking.zone;
              const isAvailable =
                matchesZone &&
                table.capacity >= booking.partySize &&
                availableIds.has(id);

              return (
                <button
                  key={id}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => onSelectTable(table)}
                  onMouseEnter={() => setHoveredTableId(id)}
                  onMouseLeave={() => setHoveredTableId(null)}
                  onFocus={() => setHoveredTableId(id)}
                  onBlur={() => setHoveredTableId(null)}
                  style={{
                    left: `${table.x}%`,
                    top: `${table.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  aria-label={`Table ${table.tableNumber}, ${table.zone}, seats ${table.capacity}, ${
                    isSelected ? 'Selected' : isAvailable ? 'Available' : 'Reserved'
                  }`}
                  aria-pressed={isSelected}
                  className={cn(
                    'absolute flex min-h-[40px] min-w-[44px] flex-col items-center justify-center border px-2.5 py-1.5 text-center transition duration-200',
                    SHAPE_CLASSES[table.shape] || 'rounded-xl',
                    isSelected
                      ? 'z-20 scale-105 border-burgundy bg-burgundy text-cream shadow-lift ring-4 ring-burgundy/20'
                      : isAvailable
                        ? 'z-10 border-sage/70 bg-white text-ink shadow-sm hover:scale-105 hover:border-burgundy hover:text-burgundy'
                        : 'cursor-not-allowed border-hairline bg-cream-deep/80 text-ink-soft opacity-55',
                  )}
                >
                  <span className="flex items-center gap-1 text-[11px] font-extrabold leading-none">
                    {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                    {table.tableNumber}
                  </span>
                  <span className="mt-0.5 flex items-center gap-0.5 text-[9px] font-semibold opacity-80">
                    <Users className="h-2.5 w-2.5" aria-hidden="true" />
                    {table.capacity}
                  </span>
                </button>
              );
            })}
            </div>
          </div>

          {/* Hover / Focus Tooltip Bar */}
          <div
            aria-live="polite"
            className="flex min-h-[48px] items-center justify-between gap-4 border-t border-hairline bg-cream px-5 py-3 text-xs"
          >
            {hoveredTable ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-bold text-ink">
                  {hoveredTable.tableNumber} &middot; {hoveredTable.zone}
                </span>
                <span className="text-ink-muted">
                  Seats up to {hoveredTable.capacity} &middot; {hoveredTable.shape}
                </span>
                {hoveredTable.description && (
                  <span className="text-ink-soft">{hoveredTable.description}</span>
                )}
              </div>
            ) : (
              <span className="flex items-center gap-2 text-ink-muted">
                <Info className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                Hover or select any available table to inspect its seating capacity and room notes.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
