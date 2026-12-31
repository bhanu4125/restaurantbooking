import { Server } from 'socket.io';
import { allowedOrigins } from '../middleware/security.js';

let io = null;

/**
 * Attach Socket.IO to the HTTP server. Broadcasts are best-effort: when the
 * realtime layer is not initialised (scripts, tests) emit helpers are no-ops.
 */
export const initSocket = (httpServer) => {
  if (io) {
    return io;
  }

  io = new Server(httpServer, {
    path: '/socket.io',
    serveClient: false,
    cors: {
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST'],
    },
    pingInterval: 25_000,
    pingTimeout: 20_000,
  });

  io.on('connection', (socket) => {
    socket.emit('realtime:connected', {
      socketId: socket.id,
      connectedAt: new Date().toISOString(),
    });

    socket.on('disconnect', () => {
      // Connection lifecycle is handled by Socket.IO; nothing to clean up yet.
    });
  });

  return io;
};

export const getIO = () => io;

const broadcast = (event, payload) => {
  if (!io) {
    return false;
  }
  io.emit(event, payload);
  return true;
};

/** Minimal public table shape — no internal or guest data. */
export const serializeTableForRealtime = (table) => {
  if (!table) return null;
  const source = table.toObject ? table.toObject() : table;
  return {
    _id: source._id,
    tableNumber: source.tableNumber,
    capacity: source.capacity,
    zone: source.zone,
    shape: source.shape,
    status: source.status,
    x: source.x,
    y: source.y,
    description: source.description || '',
    isActive: source.isActive,
    updatedAt: source.updatedAt,
  };
};

/** Minimal reservation shape — excludes guest contact details. */
export const serializeReservationForRealtime = (reservation) => {
  if (!reservation) return null;
  const source = reservation.toObject ? reservation.toObject() : reservation;
  const rawTableId = source.tableId?._id || source.tableId || null;
  const rawUserId = source.userId?._id || source.userId || null;
  return {
    _id: source._id,
    confirmationCode: source.confirmationCode,
    date: source.date,
    timeSlot: source.timeSlot,
    tableId: rawTableId,
    userId: rawUserId,
    partySize: source.partySize,
    status: source.status,
    occasion: source.occasion || '',
    updatedAt: source.updatedAt,
  };
};

/** Minimal waitlist shape plus queue position when available. */
export const serializeWaitlistForRealtime = (entry, extra = {}) => {
  if (!entry) return null;
  const source = entry.toObject ? entry.toObject() : entry;
  return {
    _id: source._id,
    date: source.date,
    timeSlot: source.timeSlot,
    zone: source.zone,
    partySize: source.partySize,
    status: source.status,
    position: extra.position ?? null,
    queueLength: extra.queueLength ?? null,
    updatedAt: source.updatedAt,
  };
};

export const emitTableUpdated = (table) => broadcast('table:updated', serializeTableForRealtime(table));

export const emitReservationCreated = (reservation) => broadcast(
  'reservation:created',
  serializeReservationForRealtime(reservation),
);

export const emitReservationUpdated = (reservation) => broadcast(
  'reservation:updated',
  serializeReservationForRealtime(reservation),
);

export const emitWaitlistUpdated = (entry, extra = {}) => broadcast(
  'waitlist:updated',
  serializeWaitlistForRealtime(entry, extra),
);

/**
 * Close the Socket.IO server and all client connections. Resolves once closed.
 */
export const closeSocket = () => new Promise((resolve) => {
  if (!io) {
    resolve();
    return;
  }

  const current = io;
  io = null;
  current.close(() => resolve());
});

export default {
  initSocket,
  getIO,
  closeSocket,
  emitTableUpdated,
  emitReservationCreated,
  emitReservationUpdated,
  emitWaitlistUpdated,
};
