/**
 * Shared TanStack Query key prefixes. Realtime events and feature hooks
 * invalidate by these prefixes so every cached view stays in sync.
 */
export const queryKeys = Object.freeze({
  tables: ['tables'],
  availability: ['availability'],
  reservations: ['reservations'],
  waitlist: ['waitlist'],
  menu: ['menu'],
  reviews: ['reviews'],
  analytics: ['analytics'],
  events: ['events'],
});

export const allRealtimeQueryKeys = Object.freeze(Object.values(queryKeys));

export default queryKeys;
