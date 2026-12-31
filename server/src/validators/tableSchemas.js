import { z } from 'zod';
import { TABLE_STATUSES, TABLE_ZONES } from '../models/Table.js';

export const updateTableStatusSchema = z.object({
  status: z.enum(TABLE_STATUSES, {
    errorMap: () => ({ message: `Status must be one of: ${TABLE_STATUSES.join(', ')}` }),
  }),
});

export const tableQuerySchema = z.object({
  zone: z
    .enum(TABLE_ZONES, {
      errorMap: () => ({ message: `Zone must be one of: ${TABLE_ZONES.join(', ')}` }),
    })
    .optional(),
  status: z
    .enum(TABLE_STATUSES, {
      errorMap: () => ({ message: `Status must be one of: ${TABLE_STATUSES.join(', ')}` }),
    })
    .optional(),
  minCapacity: z.coerce.number().int().min(1).max(20).optional(),
  includeInactive: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
});

export default { updateTableStatusSchema, tableQuerySchema };
