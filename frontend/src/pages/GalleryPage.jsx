import { useState, useEffect, useMemo } from 'react';
import { Expand, ChevronLeft, ChevronRight } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import ModalDialog from '../components/ModalDialog';

const GALLERY_CATEGORIES = [
  'All',
  'Cafe Interior',
  'Coffee Collection',
  'Food',
  'Desserts',
  'Special Moments',
];

export default function GalleryPage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  useEffect(() => {
    let active = true;
    api
      .get('/gallery')
      .then((res) => {
        if (active) setImages(res.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredImages = useMemo(() => {
    if (activeCategory === 'All') return images;
    return images.filter((img) => img.category === activeCategory);
  }, [images, activeCategory]);

  const currentImage = lightboxIdx >= 0 ? filteredImages[lightboxIdx] : null;

  return (
    <div className="bg-cream pb-24">
      <section className="bg-espresso text-cream py-16 sm:py-20 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-[0.28em] text-gold font-medium">
            Visual Anthology
          </span>
          <h1 className="lf-hero-title font-serif font-semibold mt-3 mb-4">
            The La Fiora Gallery
          </h1>
          <p className="text-sm sm:text-base text-cream/80 max-w-2xl mx-auto">
            Step inside our architectural salons, marble espresso bars, patisserie ateliers, and
            botanical moments.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                setLightboxIdx(-1);
              }}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.16em] font-medium rounded-sm border transition-colors min-h-[42px] ${
                activeCategory === cat
                  ? 'bg-espresso text-gold border-espresso'
                  : 'bg-white text-espresso border-gold/35 hover:bg-beige/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="aspect-[4/3] bg-white/70 border border-gold/20 rounded-sm animate-pulse"
              />
            ))}
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="bg-white border border-gold/30 rounded-sm p-12 text-center">
            <p className="font-serif text-2xl text-espresso">
              No gallery photographs in {activeCategory} yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredImages.map((img, idx) => (
              <button
                key={img._id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                aria-label={`Open full-screen preview of ${img.title}`}
                className="group relative aspect-[4/3] rounded-sm overflow-hidden border border-gold/30 bg-beige/40 text-left shadow-card hover:shadow-editorial transition-shadow"
              >
                <img
                  src={resolveMediaUrl(img.imageUrl)}
                  alt={img.title}
                  loading="lazy"
                  className="w-full h-full object-cover lf-card-image"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/20 to-transparent opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-300 p-5 flex flex-col justify-between">
                  <span className="self-end p-2 rounded-full bg-cream/20 backdrop-blur-sm text-cream">
                    <Expand className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-gold block">
                      {img.category}
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-cream mt-0.5">
                      {img.title}
                    </h2>
                    {img.caption && (
                      <p className="text-xs text-cream/80 mt-1 line-clamp-2">{img.caption}</p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <ModalDialog
        open={Boolean(currentImage)}
        onClose={() => setLightboxIdx(-1)}
        title={currentImage?.title}
        maxWidthClass="max-w-5xl"
        dark
      >
        {currentImage && (
          <div className="space-y-4">
            <div className="aspect-[16/10] bg-black/50 rounded-sm overflow-hidden border border-gold/25">
              <img
                src={resolveMediaUrl(currentImage.imageUrl)}
                alt={currentImage.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  {currentImage.category}
                </span>
                {currentImage.caption && (
                  <p className="text-sm text-cream/80 mt-1">{currentImage.caption}</p>
                )}
              </div>

              {filteredImages.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIdx(
                        (i) => (i - 1 + filteredImages.length) % filteredImages.length
                      )
                    }
                    className="p-2.5 border border-gold/40 text-gold rounded-sm hover:bg-gold hover:text-espresso transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="text-xs text-cream/70 px-2">
                    {lightboxIdx + 1} / {filteredImages.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setLightboxIdx((i) => (i + 1) % filteredImages.length)}
                    className="p-2.5 border border-gold/40 text-gold rounded-sm hover:bg-gold hover:text-espresso transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
