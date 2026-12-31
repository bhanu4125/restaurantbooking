import Table, { TABLE_STATUS_LABELS, TABLE_ZONES } from '../models/Table.js';
import { emitTableUpdated } from '../realtime/socket.js';
import AppError from '../utils/AppError.js';

const groupByZone = (tables) => TABLE_ZONES.map((zone) => {
  const zoneTables = tables.filter((table) => table.zone === zone);
  const totalCapacity = zoneTables.reduce((sum, table) => sum + table.capacity, 0);
  const byStatus = zoneTables.reduce((accumulator, table) => {
    accumulator[table.status] = (accumulator[table.status] || 0) + 1;
    return accumulator;
  }, {});

  return {
    zone,
    tableCount: zoneTables.length,
    totalCapacity,
    byStatus,
    tables: zoneTables,
  };
});

/**
 * GET /api/tables — public floor plan data with optional filters.
 */
export const listTables = async (req, res) => {
  const { zone, status, minCapacity, includeInactive } = req.query;
  const query = {};

  if (!includeInactive) {
    query.isActive = true;
  }
  if (zone) {
    query.zone = zone;
  }
  if (status) {
    query.status = status;
  }
  if (minCapacity) {
    query.capacity = { $gte: minCapacity };
  }

  const tables = await Table.find(query).sort({ zone: 1, tableNumber: 1 }).lean();
  const zones = groupByZone(tables);

  res.status(200).json({
    status: 'success',
    results: tables.length,
    data: {
      tables,
      zones,
      totalTables: tables.length,
      statuses: TABLE_STATUS_LABELS,
    },
  });
};

/**
 * GET /api/tables/floor-plan — grouped floor plan with live status summary.
 */
export const getFloorPlan = async (req, res) => {
  const tables = await Table.find({ isActive: true }).sort({ zone: 1, tableNumber: 1 }).lean();
  const zones = groupByZone(tables);
  const statusSummary = tables.reduce((accumulator, table) => {
    accumulator[table.status] = (accumulator[table.status] || 0) + 1;
    return accumulator;
  }, Object.fromEntries(Object.keys(TABLE_STATUS_LABELS).map((key) => [key, 0])));

  res.status(200).json({
    status: 'success',
    data: {
      floorPlan: {
        grid: { width: 100, height: 100 },
        generatedAt: new Date().toISOString(),
        totalTables: tables.length,
        statusSummary,
        statusLabels: TABLE_STATUS_LABELS,
        zones,
        tables,
      },
    },
  });
};

/**
 * GET /api/tables/:id
 */
export const getTable = async (req, res) => {
  const table = await Table.findById(req.params.id).lean();
  if (!table) {
    throw new AppError('Table not found.', 404, { code: 'TABLE_NOT_FOUND' });
  }

  res.status(200).json({
    status: 'success',
    data: { table },
  });
};

/**
 * PATCH /api/tables/:id/status — staff toggle between Available, Reserved, Seated, Cleaning.
 */
export const updateTableStatus = async (req, res) => {
  const table = await Table.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true },
  ).lean();

  if (!table) {
    throw new AppError('Table not found.', 404, { code: 'TABLE_NOT_FOUND' });
  }

  emitTableUpdated(table);

  res.status(200).json({
    status: 'success',
    data: { table },
  });
};

export const updateTable = async (req, res) => {
  const allowed = ['capacity', 'zone', 'x', 'y', 'shape', 'status', 'description', 'isActive'];
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([key]) => allowed.includes(key)),
  );

  const table = await Table.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).lean();

  if (!table) {
    throw new AppError('Table not found.', 404, { code: 'TABLE_NOT_FOUND' });
  }

  emitTableUpdated(table);

  res.status(200).json({
    status: 'success',
    data: { table },
  });
};

export default { listTables, getFloorPlan, getTable, updateTableStatus, updateTable };
