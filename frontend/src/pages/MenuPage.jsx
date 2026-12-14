import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Sparkles, Award, X } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [onlyBestSellers, setOnlyBestSellers] = useState(false);
  const [dietaryFilter, setDietaryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const [inspectProduct, setInspectProduct] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const loadMenu = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories?activeOnly=true'),
          api.get('/products'),
        ]);
        if (!active) return;
        setCategories(catRes.data || []);
        setProducts(prodRes.data || []);
      } catch {
        showToast('Could not load menu right now.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadMenu();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = products.filter((item) => {
      if (selectedCategory !== 'all' && item.category?.slug !== selectedCategory) {
        return false;
      }
      if (onlyFeatured && !item.isFeatured) return false;
      if (onlyBestSellers && !item.isBestSeller) return false;
      if (dietaryFilter !== 'All' && item.dietaryType !== dietaryFilter) return false;

      if (q) {
        const haystack = `${item.name} ${item.description} ${item.tastingNotes || ''} ${
          item.category?.name || ''
        }`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'name_asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...list].sort(
      (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || Number(b.isBestSeller) - Number(a.isBestSeller)
    );
  }, [
    products,
    selectedCategory,
    onlyFeatured,
    onlyBestSellers,
    dietaryFilter,
    searchTerm,
    sortBy,
  ]);

  const handleAddToCart = (product, qty = 1) => {
    addToCart(product, qty);
    showToast(`Added ${qty} × ${product.name} to your bag.`);
  };

  const resetFilters = () => {
    handleCategoryChange('all');
    setSearchTerm('');
    setOnlyFeatured(false);
    setOnlyBestSellers(false);
    setDietaryFilter('All');
    setSortBy('featured');
  };

  return (
    <div className="bg-cream pb-24">
      {/* Header Banner */}
      <section className="bg-espresso text-cream py-16 sm:py-20 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-[0.28em] text-gold font-medium">
            La Carte Gastronomique
          </span>
          <h1 className="lf-hero-title font-serif font-semibold mt-3 mb-4">
            Our Artisanal Menu
          </h1>
          <p className="text-sm sm:text-base text-cream/80 max-w-2xl mx-auto">
            Curated single-origin coffees, botanical teas, wood-fired sourdough pies, handmade
            pastas, and Parisian patisserie crafted fresh throughout the day.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Search & Filter Controls */}
        <search className="bg-white border border-gold/30 rounded-sm p-5 shadow-card space-y-5 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-5">
              <label
                htmlFor="menu-search"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Search Menu
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-coffee absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="menu-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search espresso, truffle pasta, tiramisu…"
                  className="w-full pl-10 pr-10 py-2.5 bg-cream/60 border border-espresso/20 rounded-sm text-sm min-h-[44px]"
                />
                {searchTerm && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-espresso/60 hover:text-espresso"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="dietary-select"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Dietary Preference
              </label>
              <select
                id="dietary-select"
                value={dietaryFilter}
                onChange={(e) => setDietaryFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-cream/60 border border-espresso/20 rounded-sm text-sm min-h-[44px]"
              >
                <option value="All">All Creations</option>
                <option value="Veg">Vegetarian Only</option>
                <option value="Non-Veg">Non-Vegetarian Only</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="menu-sort"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Sort By
              </label>
              <select
                id="menu-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-cream/60 border border-espresso/20 rounded-sm text-sm min-h-[44px]"
              >
                <option value="featured">Curator Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gold/20">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-pressed={onlyFeatured}
                onClick={() => setOnlyFeatured((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.14em] rounded-sm border transition-colors min-h-[40px] ${
                  onlyFeatured
                    ? 'bg-espresso text-gold border-espresso'
                    : 'bg-cream/60 text-espresso border-gold/35 hover:bg-beige/60'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Featured</span>
              </button>

              <button
                type="button"
                aria-pressed={onlyBestSellers}
                onClick={() => setOnlyBestSellers((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.14em] rounded-sm border transition-colors min-h-[40px] ${
                  onlyBestSellers
                    ? 'bg-espresso text-gold border-espresso'
                    : 'bg-cream/60 text-espresso border-gold/35 hover:bg-beige/60'
                }`}
              >
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Best Sellers</span>
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-coffee">
              <span aria-live="polite">
                Showing <strong className="text-espresso">{filteredProducts.length}</strong> items
              </span>
              {(selectedCategory !== 'all' ||
                searchTerm ||
                onlyFeatured ||
                onlyBestSellers ||
                dietaryFilter !== 'All') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="underline hover:text-espresso font-medium"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </search>

        {/* 12 Category Pills */}
        <div
          role="region"
          aria-label="Menu Categories"
          className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-thin"
        >
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-4 py-2.5 text-xs uppercase tracking-[0.15em] font-medium rounded-sm border whitespace-nowrap transition-colors min-h-[42px] ${
              selectedCategory === 'all'
                ? 'bg-espresso text-gold border-espresso'
                : 'bg-white text-espresso border-gold/35 hover:bg-beige/60'
            }`}
          >
            All Categories ({products.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.15em] font-medium rounded-sm border whitespace-nowrap transition-colors min-h-[42px] ${
                selectedCategory === cat.slug
                  ? 'bg-espresso text-gold border-espresso'
                  : 'bg-white text-espresso border-gold/35 hover:bg-beige/60'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 bg-white/70 border border-gold/20 rounded-sm animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-gold/30 rounded-sm p-14 text-center space-y-4">
            <h2 className="font-serif text-3xl text-espresso">No Matching Creations Found</h2>
            <p className="text-sm text-espresso/75 max-w-md mx-auto">
              Try adjusting your search phrase, category, or dietary filter to explore our full
              collection.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em] rounded-sm hover:bg-coffee transition-colors"
            >
              View All Menu Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={handleAddToCart}
                onInspect={setInspectProduct}
              />
            ))}
          </div>
        )}
      </div>

      <ProductDetailModal
        product={inspectProduct}
        open={Boolean(inspectProduct)}
        onClose={() => setInspectProduct(null)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
