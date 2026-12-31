import { z } from 'zod';
import { MENU_CATEGORIES } from '../models/MenuItem.js';

const booleanish = z
  .enum(['true', 'false', '1', '0'], {
    errorMap: () => ({ message: 'Must be true or false' }),
  })
  .transform((value) => value === 'true' || value === '1');

const stringList = z
  .array(z.string().trim().min(1).max(40))
  .max(15)
  .transform((values) => [...new Set(values)]);

export const menuQuerySchema = z.object({
  category: z
    .enum(MENU_CATEGORIES, {
      errorMap: () => ({ message: `Category must be one of: ${MENU_CATEGORIES.join(', ')}` }),
    })
    .optional(),
  signature: booleanish.optional(),
  isSignature: booleanish.optional(),
  featured: booleanish.optional(),
  available: booleanish.optional(),
  dietaryTag: z.string().trim().max(40).optional(),
  dietaryTags: z.string().trim().max(200).optional(),
  tag: z.string().trim().max(40).optional(),
  search: z.string().trim().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['default', 'name', 'price-asc', 'price-desc', 'newest']).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const createMenuItemSchema = z.object({
  name: z
    .string({ required_error: 'Dish name is required' })
    .trim()
    .min(2, 'Dish name must be at least 2 characters')
    .max(100, 'Dish name cannot exceed 100 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(5, 'Description must be at least 5 characters')
    .max(500, 'Description cannot exceed 500 characters'),
  price: z.coerce
    .number({ invalid_type_error: 'Price must be a number' })
    .min(0, 'Price cannot be negative')
    .max(100000, 'Price is unrealistically high'),
  category: z.enum(MENU_CATEGORIES, {
    errorMap: () => ({ message: `Category must be one of: ${MENU_CATEGORIES.join(', ')}` }),
  }),
  dietaryTags: stringList.optional().default([]),
  allergens: stringList.optional().default([]),
  imageUrl: z.string().trim().max(500).optional().default(''),
  isSignature: z.boolean().optional().default(false),
  isAvailable: z.boolean().optional().default(true),
});

export const updateMenuItemSchema = createMenuItemSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export default { menuQuerySchema, createMenuItemSchema, updateMenuItemSchema };
