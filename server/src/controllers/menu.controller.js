import MenuItem, { MENU_CATEGORIES } from '../models/MenuItem.js';
import AppError from '../utils/AppError.js';

const CATEGORY_ORDER = Object.fromEntries(MENU_CATEGORIES.map((category, index) => [category, index]));

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sortItems = (items, sort) => {
  const sorted = [...items];
  switch (sort) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'newest':
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    default:
      return sorted.sort((a, b) => {
        const byCategory = (CATEGORY_ORDER[a.category] ?? 99) - (CATEGORY_ORDER[b.category] ?? 99);
        if (byCategory !== 0) return byCategory;
        if (a.isSignature !== b.isSignature) return a.isSignature ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
  }
};

/**
 * GET /api/menu
 * Filters: category, signature / isSignature, available, dietaryTag(s), search / q, sort, limit
 */
export const listMenuItems = async (req, res) => {
  const {
    category,
    signature,
    isSignature,
    featured,
    available,
    dietaryTag,
    dietaryTags,
    tag,
    search,
    q,
    sort = 'default',
    limit,
  } = req.query;

  const query = {};

  if (category) query.category = category;
  if (available !== undefined) query.isAvailable = available;

  const signatureFilter = signature ?? isSignature ?? featured;
  if (signatureFilter !== undefined) query.isSignature = signatureFilter;

  const tags = [dietaryTag, ...(dietaryTags ? dietaryTags.split(',') : []), tag]
    .filter(Boolean)
    .map((value) => value.trim())
    .filter(Boolean);

  if (tags.length) {
    query.dietaryTags = { $all: [...new Set(tags)] };
  }

  const searchTerm = (search || q || '').trim();
  if (searchTerm) {
    const pattern = new RegExp(escapeRegex(searchTerm), 'i');
    query.$or = [
      { name: pattern },
      { description: pattern },
      { dietaryTags: pattern },
      { allergens: pattern },
    ];
  }

  let items = await MenuItem.find(query).lean();
  items = sortItems(items, sort);

  const total = items.length;
  if (limit) {
    items = items.slice(0, limit);
  }

  res.status(200).json({
    status: 'success',
    results: items.length,
    data: {
      items,
      total,
      categories: MENU_CATEGORIES,
      filters: { category: category || null, signature: signatureFilter ?? null, search: searchTerm || null, tags },
    },
  });
};

/**
 * GET /api/menu/:id
 */
export const getMenuItem = async (req, res) => {
  const item = await MenuItem.findById(req.params.id).lean();
  if (!item) {
    throw new AppError('Menu item not found.', 404, { code: 'MENU_ITEM_NOT_FOUND' });
  }

  res.status(200).json({
    status: 'success',
    data: { item },
  });
};

/**
 * POST /api/menu — admin only.
 */
export const createMenuItem = async (req, res) => {
  const item = await MenuItem.create(req.body);
  res.status(201).json({
    status: 'success',
    data: { item },
  });
};

/**
 * PATCH /api/menu/:id — admin only.
 */
export const updateMenuItem = async (req, res) => {
  const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).lean();

  if (!item) {
    throw new AppError('Menu item not found.', 404, { code: 'MENU_ITEM_NOT_FOUND' });
  }

  res.status(200).json({
    status: 'success',
    data: { item },
  });
};

/**
 * DELETE /api/menu/:id — admin only.
 */
export const deleteMenuItem = async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id).lean();
  if (!item) {
    throw new AppError('Menu item not found.', 404, { code: 'MENU_ITEM_NOT_FOUND' });
  }

  res.status(200).json({
    status: 'success',
    message: 'Menu item removed',
    data: { item },
  });
};

export default { listMenuItems, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem };
