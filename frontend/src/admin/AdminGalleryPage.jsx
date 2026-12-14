import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import ModalDialog from '../components/ModalDialog';

const GALLERY_CATEGORIES = [
  'Cafe Interior',
  'Coffee Collection',
  'Food',
  'Desserts',
  'Special Moments',
];

export default function AdminGalleryPage() {
  const { showToast } = useToast();
  const [images, setImages] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    caption: '',
    category: 'Cafe Interior',
    imageUrl: '',
    isInstagramFeatured: false,
  });
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadGallery = useCallback(async () => {
    try {
      const { data } = await api.get('/gallery');
      setImages(data || []);
    } catch {
      showToast('Failed to load gallery.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('caption', form.caption);
      fd.append('category', form.category);
      fd.append('imageUrl', form.imageUrl);
      fd.append('isInstagramFeatured', String(form.isInstagramFeatured));
      if (imageFile) fd.append('image', imageFile);

      const { data } = await api.post('/gallery', fd);
      showToast(data.message);
      setModalOpen(false);
      setForm({
        title: '',
        caption: '',
        category: 'Cafe Interior',
        imageUrl: '',
        isInstagramFeatured: false,
      });
      setImageFile(null);
      await loadGallery();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to add gallery image.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (img) => {
    if (!window.confirm(`Remove "${img.title}" from the gallery?`)) return;
    try {
      const { data } = await api.delete(`/gallery/${img._id}`);
      showToast(data.message);
      setImages((prev) => prev.filter((item) => item._id !== img._id));
    } catch {
      showToast('Failed to delete image.', 'error');
    }
  };

  const filtered =
    categoryFilter === 'All'
      ? images
      : images.filter((i) => i.category === categoryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-espresso">
            Gallery Management
          </h1>
          <p className="text-sm text-coffee">
            Curate photography for the visual gallery and homepage Instagram strip.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-coffee transition-colors"
        >
          <Plus className="w-4 h-4 text-gold" aria-hidden="true" />
          <span>Add Image</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', ...GALLERY_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-sm border ${
              categoryFilter === cat
                ? 'bg-espresso text-gold border-espresso'
                : 'bg-white text-espresso border-gold/30 hover:bg-beige/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-coffee">Loading gallery…</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((img) => (
            <article
              key={img._id}
              className="bg-white border border-gold/30 rounded-sm overflow-hidden shadow-card flex flex-col"
            >
              <div className="aspect-[4/3] bg-beige/40 overflow-hidden relative">
                <img
                  src={resolveMediaUrl(img.imageUrl)}
                  alt={img.title}
                  className="w-full h-full object-cover"
                />
                {img.isInstagramFeatured && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 bg-espresso/90 text-gold text-[10px] uppercase tracking-wider rounded-sm">
                    Instagram Row
                  </span>
                )}
              </div>
              <div className="p-4 flex-1 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-coffee">
                    {img.category}
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-espresso">
                    {img.title}
                  </h2>
                  {img.caption && (
                    <p className="text-xs text-espresso/75 mt-1">{img.caption}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(img)}
                  aria-label={`Delete ${img.title}`}
                  className="p-2 text-red-700 hover:bg-red-50 rounded-sm shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Gallery Photograph"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label
              htmlFor="gal-title"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Title *
            </label>
            <input
              id="gal-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
            />
          </div>

          <div>
            <label
              htmlFor="gal-cat"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Category *
            </label>
            <select
              id="gal-cat"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="gal-caption"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Caption
            </label>
            <input
              id="gal-caption"
              type="text"
              value={form.caption}
              onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
            />
          </div>

          <div>
            <label
              htmlFor="gal-url"
              className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
            >
              Image URL / Path
            </label>
            <input
              id="gal-url"
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
              placeholder="/images/hero-cafe.jpg or https://..."
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm min-h-[44px]"
            />
          </div>

          <div>
            <span className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
              Or Upload Image File
            </span>
            <label className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-dashed border-espresso/35 rounded-sm cursor-pointer hover:bg-beige/40 min-h-[44px] text-xs">
              <Upload className="w-4 h-4 text-coffee shrink-0" aria-hidden="true" />
              <span className="truncate">
                {imageFile ? imageFile.name : 'Choose JPG/PNG/WebP…'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.isInstagramFeatured}
              onChange={(e) =>
                setForm((p) => ({ ...p, isInstagramFeatured: e.target.checked }))
              }
              className="accent-[#30211B] w-4 h-4"
            />
            <span>Feature in Homepage Instagram Grid</span>
          </label>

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
              {saving ? 'Uploading…' : 'Add Photograph'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
