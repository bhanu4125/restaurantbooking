import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys, allRealtimeQueryKeys } from '../services/queryKeys.js';
import { getSocket } from '../services/socket.js';

/**
 * Maps each Socket.IO broadcast to the TanStack Query caches it affects.
 * Table status changes refresh floor plans + availability; reservation and
 * waitlist moves refresh every dependent view (including analytics).
 */
export const REALTIME_EVENT_KEYS = Object.freeze({
  'table:updated': [queryKeys.tables, queryKeys.availability, queryKeys.analytics],
  'reservation:created': [
    queryKeys.reservations,
    queryKeys.tables,
    queryKeys.availability,
    queryKeys.waitlist,
    queryKeys.analytics,
  ],
  'reservation:updated': [
    queryKeys.reservations,
    queryKeys.tables,
    queryKeys.availability,
    queryKeys.waitlist,
    queryKeys.analytics,
  ],
  'waitlist:updated': [
    queryKeys.waitlist,
    queryKeys.reservations,
    queryKeys.analytics,
  ],
});

export const REALTIME_EVENTS = Object.freeze(Object.keys(REALTIME_EVENT_KEYS));

/**
 * useRealtimeTables
 *
 * Connects to the AMBRA realtime gateway and bridges broadcasts into TanStack
 * Query invalidations. Mount once near the app root (App.jsx).
 *
 * @param {{ enabled?: boolean }} [options]
 * @returns {{
 *   connected: boolean,
 *   status: 'connecting' | 'connected' | 'disconnected' | 'error',
 *   socketId: string | null,
 *   lastEvent: { type: string, payload: unknown, at: number } | null,
 * }}
 */
export function useRealtimeTables({ enabled = true, onEvent } = {}) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(enabled ? 'connecting' : 'disconnected');
  const [socketId, setSocketId] = useState(null);
  const [lastEvent, setLastEvent] = useState(null);
  const hasConnectedRef = useRef(false);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const socket = getSocket();

    const invalidateKeys = (keys) => {
      keys.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    };

    const handleConnect = () => {
      setStatus('connected');
      setSocketId(socket.id || null);

      if (hasConnectedRef.current) {
        // Reconnected after a drop — refetch everything to catch missed events.
        invalidateKeys(allRealtimeQueryKeys);
      }
      hasConnectedRef.current = true;
    };

    const handleDisconnect = () => {
      setStatus('disconnected');
      setSocketId(null);
    };

    const handleConnectError = () => {
      setStatus('error');
      setSocketId(null);
    };

    const eventHandlers = {};
    REALTIME_EVENTS.forEach((eventName) => {
      eventHandlers[eventName] = (payload) => {
        setLastEvent({ type: eventName, payload, at: Date.now() });
        invalidateKeys(REALTIME_EVENT_KEYS[eventName]);
        onEventRef.current?.(eventName, payload);
      };
      socket.on(eventName, eventHandlers[eventName]);
    });

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);

    if (socket.connected) {
      handleConnect();
    } else if (!socket.active) {
      socket.connect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      REALTIME_EVENTS.forEach((eventName) => {
        socket.off(eventName, eventHandlers[eventName]);
      });
    };
  }, [enabled, queryClient]);

  return {
    connected: status === 'connected',
    status,
    socketId,
    lastEvent,
  };
}

export default useRealtimeTables;
