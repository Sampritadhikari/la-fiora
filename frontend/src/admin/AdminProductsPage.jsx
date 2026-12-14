import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, Sparkles, Upload } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import ModalDialog from '../components/ModalDialog';
import DietaryBadge from '../components/DietaryBadge';
import { formatINR } from '../utils/formatters';

const INITIAL_FORM = {
  name: '',
  description: '',
  tastingNotes: '',
  price: '',
  category: '',
  image: '/images/signature-coffee.jpg',
  dietaryType: 'Veg',
  preparationTime: '10–15 mins',
  isAvailable: true,
  isFeatured: false,
  isBestSeller: false,
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
    } catch {
      showToast('Failed to load products.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
      category: categories[0]?._id || '',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || '',
      description: product.description || '',
      tastingNotes: product.tastingNotes || '',
      price: String(product.price || ''),
      category: product.category?._id || '',
      image: product.image || '',
      dietaryType: product.dietaryType || 'Veg',
      preparationTime: product.preparationTime || '10–15 mins',
      isAvailable: Boolean(product.isAvailable),
      isFeatured: Boolean(product.isFeatured),
      isBestSeller: Boolean(product.isBestSeller),
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        fd.append(key, String(val));
      });
      if (imageFile) {
        fd.append('image', imageFile);
      }

      if (editingId) {
        const { data } = await api.put(`/products/${editingId}`, fd);
        showToast(data.message);
      } else {
        const { data } = await api.post('/products', fd);
        showToast(data.message);
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleField = async (product, field) => {
    try {
      const { data } = await api.put(`/products/${product._id}`, {
        [field]: !product[field],
      });
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? data.product : p))
      );
      showToast(`${product.name} updated.`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update product.', 'error');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    try {
      const { data } = await api.delete(`/products/${product._id}`);
      showToast(data.message);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete product.', 'error');
    }
  };

  const filtered = products.filter((p) => {
    if (categoryFilter !== 'all' && p.category?._id !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.category?.name || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-espresso">
            Product Management
          </h1>
          <p className="text-sm text-coffee">
            Add creations, upload images, adjust INR pricing, and toggle availability or featured badges.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-coffee transition-colors"
        >
          <Plus className="w-4 h-4 text-gold" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gold/30 rounded-sm p-4 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-coffee absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full pl-9 pr-4 py-2 bg-cream/60 border border-espresso/20 rounded-sm text-sm min-h-[42px]"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 bg-cream/60 border border-espresso/20 rounded-sm text-sm min-h-[42px]"
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gold/30 rounded-sm shadow-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-beige/40 border-b border-gold/25 text-xs uppercase tracking-[0.14em] text-coffee">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Dietary</th>
              <th className="p-4">Availability</th>
              <th className="p-4">Featured</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-coffee">
                  Loading products…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-coffee">
                  No products found.
                </td>
              </tr>
            ) : (
              filtered.map((product) => (
                <tr key={product._id} className="hover:bg-cream/40">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveMediaUrl(product.image)}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded-sm border border-gold/25 shrink-0"
                      />
                      <div>
                        <p className="font-medium text-espresso">{product.name}</p>
                        {product.isBestSeller && (
                          <span className="text-[10px] uppercase tracking-wider text-coffee font-semibold">
                            Best Seller
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-coffee">{product.category?.name || '—'}</td>
                  <td className="p-4 font-semibold text-espresso">
                    {formatINR(product.price)}
                  </td>
                  <td className="p-4">
                    <DietaryBadge type={product.dietaryType} />
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => handleToggleField(product, 'isAvailable')}
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        product.isAvailable
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-red-50 text-red-800 border-red-300'
                      }`}
                    >
                      {product.isAvailable ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => handleToggleField(product, 'isFeatured')}
                      aria-label={`Toggle featured status for ${product.name}`}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${
                        product.isFeatured
                          ? 'bg-espresso text-gold border-espresso'
                          : 'bg-cream text-coffee border-gold/30'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>{product.isFeatured ? 'Featured' : 'Standard'}</span>
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        aria-label={`Edit ${product.name}`}
                        className="p-2 text-espresso hover:bg-beige rounded-sm transition-colors"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="p-2 text-red-700 hover:bg-red-50 rounded-sm transition-colors"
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

      {/* Add / Edit Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Menu Creation' : 'Add New Menu Creation'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="prod-name"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Product Name *
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="prod-cat"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Category *
              </label>
              <select
                id="prod-cat"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Price (INR ₹) *
              </label>
              <input
                id="prod-price"
                type="number"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="prod-diet"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Dietary Type
              </label>
              <select
                id="prod-diet"
                value={form.dietaryType}
                onChange={(e) => setForm((p) => ({ ...p, dietaryType: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
              >
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="prod-prep"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Prep Time
              </label>
              <input
                id="prod-prep"
                type="text"
                value={form.preparationTime}
                onChange={(e) => setForm((p) => ({ ...p, preparationTime: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-desc"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Description *
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm"
            />
          </div>

          <div>
            <label
              htmlFor="prod-notes"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Tasting Notes (Optional)
            </label>
            <input
              id="prod-notes"
              type="text"
              value={form.tastingNotes}
              onChange={(e) => setForm((p) => ({ ...p, tastingNotes: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label
                htmlFor="prod-img-url"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Image URL / Path
              </label>
              <input
                id="prod-img-url"
                type="text"
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
              />
            </div>
            <div>
              <label
                htmlFor="prod-img-file"
                className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
              >
                Or Upload Image File
              </label>
              <label className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-dashed border-espresso/35 rounded-sm cursor-pointer hover:bg-beige/40 min-h-[44px] text-xs">
                <Upload className="w-4 h-4 text-coffee shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {imageFile ? imageFile.name : 'Choose JPG/PNG/WebP…'}
                </span>
                <input
                  id="prod-img-file"
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
                className="accent-[#30211B] w-4 h-4"
              />
              <span>Available</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                className="accent-[#30211B] w-4 h-4"
              />
              <span>Featured on Home</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isBestSeller}
                onChange={(e) => setForm((p) => ({ ...p, isBestSeller: e.target.checked }))}
                className="accent-[#30211B] w-4 h-4"
              />
              <span>Best Seller</span>
            </label>
          </div>

          <div className="pt-4 border-t border-gold/25 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-5 py-2.5 border border-espresso/30 text-espresso text-xs uppercase tracking-[0.15em] rounded-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-coffee transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingId ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
