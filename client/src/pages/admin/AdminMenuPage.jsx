import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import Modal from '../../components/ui/Modal.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

const CATEGORIES = ['Starters', 'Mains', 'Desserts', 'Cellar & Cocktails'];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: 28,
  category: 'Mains',
  isSignature: false,
  isAvailable: true,
};

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/**
 * Menu CRUD Manager (/admin/menu) — add, edit, delete dishes and toggle
 * isSignature / isAvailable switches live.
 */
export default function AdminMenuPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: items = [], isLoading } = useQuery({
    queryKey: queryKeys.menu,
    queryFn: async () => {
      const response = await api.get('/menu');
      return response.data?.data?.items ?? [];
    },
    staleTime: 30_000,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingItem
        ? api.patch(`/menu/${editingItem._id}`, payload)
        : api.post('/menu', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menu });
      toast({
        variant: 'success',
        title: editingItem ? 'Dish updated' : 'Dish added',
        description: `${form.name} has been saved to the menu.`,
      });
      setModalOpen(false);
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Save failed',
        description: err?.message || 'Unable to save dish.',
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, patch }) => api.patch(`/menu/${id}`, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menu });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Toggle failed',
        description: err?.message || 'Unable to update dish.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/menu/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menu });
      toast({ variant: 'success', title: 'Dish removed' });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Delete failed',
        description: err?.message || 'Unable to delete dish.',
      });
    },
  });

  const openCreate = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || '',
      description: item.description || '',
      price: item.price ?? 28,
      category: item.category || 'Mains',
      isSignature: Boolean(item.isSignature),
      isAvailable: item.isAvailable !== false,
    });
    setModalOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    saveMutation.mutate({
      ...form,
      price: Number(form.price),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ambra-eyebrow">Culinary Catalog</p>
          <h1 className="mt-1 font-display text-4xl uppercase text-ink">Menu CRUD Manager</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Dish
        </button>
      </div>

      <div className="ambra-card overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-cream-deep" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-hairline bg-cream-deep/60 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Dish</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Signature</th>
                  <th className="px-5 py-3.5">Available</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-cream-deep/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{item.name}</p>
                      <p className="max-w-xs truncate text-xs text-ink-muted">{item.description}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-ink-muted">
                      {item.category}
                    </td>
                    <td className="px-5 py-4 font-display text-xl text-ink">
                      {priceFormatter.format(item.price)}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(item.isSignature)}
                        onClick={() =>
                          toggleMutation.mutate({
                            id: item._id,
                            patch: { isSignature: !item.isSignature },
                          })
                        }
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] transition',
                          item.isSignature
                            ? 'border-burgundy bg-burgundy text-cream'
                            : 'border-hairline bg-white text-ink-muted',
                        )}
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {item.isSignature ? 'Signature' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.isAvailable !== false}
                        onClick={() =>
                          toggleMutation.mutate({
                            id: item._id,
                            patch: { isAvailable: item.isAvailable === false },
                          })
                        }
                        className={cn(
                          'rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] transition',
                          item.isAvailable !== false
                            ? 'border-sage/40 bg-sage/10 text-sage'
                            : 'border-hairline bg-cream-deep text-ink-muted',
                        )}
                      >
                        {item.isAvailable !== false ? 'In Stock' : '86’d'}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-white text-ink hover:border-burgundy hover:text-burgundy"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(item._id)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-white text-ink-muted hover:border-burgundy hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        size="md"
        title={editingItem ? 'Edit Dish' : 'Add New Dish'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="mn-name" className="ambra-label">
              Dish Name
            </label>
            <input
              id="mn-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="ambra-input"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mn-cat" className="ambra-label">
                Category
              </label>
              <select
                id="mn-cat"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="ambra-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mn-price" className="ambra-label">
                Price (USD)
              </label>
              <input
                id="mn-price"
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                className="ambra-input"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="mn-desc" className="ambra-label">
              Description
            </label>
            <textarea
              id="mn-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="ambra-input resize-none"
              required
            />
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isSignature}
                onChange={(e) => setForm((f) => ({ ...f, isSignature: e.target.checked }))}
              />
              Chef&rsquo;s Signature
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
              />
              Available for Service
            </label>
          </div>

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="w-full rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Saving…' : 'Save Dish'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
