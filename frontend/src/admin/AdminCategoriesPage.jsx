import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import ModalDialog from '../components/ModalDialog';

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    displayOrder: '0',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data || []);
    } catch {
      showToast('Failed to load categories.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      description: '',
      displayOrder: String(categories.length + 1),
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description || '',
      displayOrder: String(cat.displayOrder ?? 0),
      isActive: Boolean(cat.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        displayOrder: Number(form.displayOrder) || 0,
      };
      if (editing) {
        const { data } = await api.put(`/categories/${editing._id}`, payload);
        showToast(data.message);
      } else {
        const { data } = await api.post('/categories', payload);
        showToast(data.message);
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to save category.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      const { data } = await api.delete(`/categories/${cat._id}`);
      showToast(data.message);
      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete category.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-espresso">
            Category Management
          </h1>
          <p className="text-sm text-coffee">
            Organize menu collections and display sequence.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-coffee transition-colors"
        >
          <Plus className="w-4 h-4 text-gold" aria-hidden="true" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="bg-white border border-gold/30 rounded-sm shadow-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-beige/40 border-b border-gold/25 text-xs uppercase tracking-[0.14em] text-coffee">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Category Name</th>
              <th className="p-4">Description</th>
              <th className="p-4">Items</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-coffee">
                  Loading categories…
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat._id} className="hover:bg-cream/40">
                  <td className="p-4 font-medium">{cat.displayOrder}</td>
                  <td className="p-4 font-semibold text-espresso">{cat.name}</td>
                  <td className="p-4 text-espresso/75 max-w-md">{cat.description || '—'}</td>
                  <td className="p-4 font-medium">{cat.productCount ?? 0}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs border ${
                        cat.isActive
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-stone-100 text-stone-700 border-stone-300'
                      }`}
                    >
                      {cat.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        aria-label={`Edit ${cat.name}`}
                        className="p-2 text-espresso hover:bg-beige rounded-sm"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="p-2 text-red-700 hover:bg-red-50 rounded-sm"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'New Category'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label
              htmlFor="cat-name"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Category Name *
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
            />
          </div>

          <div>
            <label
              htmlFor="cat-desc"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 items-center">
            <div>
              <label
                htmlFor="cat-order"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Display Order
              </label>
              <input
                id="cat-order"
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm((p) => ({ ...p, displayOrder: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                className="accent-[#30211B] w-4 h-4"
              />
              <span>Visible on Menu</span>
            </label>
          </div>

          <div className="pt-4 border-t border-gold/25 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-5 py-2.5 border border-espresso/30 text-xs uppercase tracking-[0.15em] rounded-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-coffee disabled:opacity-60"
            >
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
