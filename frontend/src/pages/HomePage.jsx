import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Coffee,
  Sparkles,
  Award,
  HeartHandshake,
  Instagram,
  Send,
  Quote,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import SectionHeading from '../components/SectionHeading';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import ModalDialog from '../components/ModalDialog';
import { StarDisplay } from '../components/StarRating';
import { formatINR } from '../utils/formatters';

const ICON_MAP = {
  Coffee,
  Sparkles,
  Award,
  HeartHandshake,
};

export default function HomePage() {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { settings, content } = useSettings();

  const [signatureCoffees, setSignatureCoffees] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [interiorPhotos, setInteriorPhotos] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [sigRes, featRes, revRes, galRes, interiorRes] = await Promise.all([
          api.get('/products?category=signature-coffee&limit=3'),
          api.get('/products?featured=true&limit=6'),
          api.get('/reviews?featured=true'),
          api.get('/gallery?instagram=true'),
          api.get('/gallery?category=Cafe%20Interior'),
        ]);

        if (!active) return;
        setSignatureCoffees(sigRes.data || []);
        setFeaturedProducts(featRes.data || []);
        setReviews((revRes.data?.reviews || []).slice(0, 3));
        setGallery((galRes.data || []).slice(0, 6));
        setInteriorPhotos((interiorRes.data || []).slice(0, 3));
      } catch {
        // Silent graceful fallback; empty states render cleanly
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleAddToCart = (product, qty = 1) => {
    addToCart(product, qty);
    showToast(`Added ${qty} × ${product.name} to your bag.`);
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterLoading(true);
    try {
      const { data } = await api.post('/contact/newsletter', { email: newsletterEmail });
      showToast(data.message);
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to subscribe right now.', 'error');
    } finally {
      setNewsletterLoading(false);
    }
  };

  const activeLightbox = lightboxIndex >= 0 ? gallery[lightboxIndex] : null;
  const primaryInterior = interiorPhotos[1] || interiorPhotos[0];
  const secondaryInterior = interiorPhotos[2] || interiorPhotos[1] || interiorPhotos[0];

  return (
    <div>
      {/* 2. Full-Screen Hero Section */}
      <section className="relative min-h-[92dvh] flex items-center bg-espresso text-cream overflow-hidden">
        <img
          src={resolveMediaUrl(content.heroImage)}
          alt={`${settings.cafeName} luxury European cafe salon`}
          ref={(el) => {
            if (el) el.setAttribute('fetchpriority', 'high');
          }}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/68 to-espresso/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-espresso/80 to-transparent"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 w-full">
          <div className="max-w-2xl lf-animate-in">
            <div className="inline-flex items-center gap-3 mb-5">
              <span className="h-[1px] w-10 bg-gold" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.32em] text-gold font-medium">
                {settings.cafeName || 'LA FIORA'} · Maison de Café
              </span>
            </div>

            <h1 className="lf-hero-title font-serif font-semibold text-cream tracking-tight mb-6">
              {content.heroHeading || settings.tagline}
            </h1>

            <p className="text-base sm:text-lg text-cream/85 leading-relaxed max-w-xl mb-9 font-light">
              {content.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2.5 px-7 py-4 bg-gold text-espresso text-xs uppercase tracking-[0.2em] font-semibold rounded-sm hover:bg-cream transition-colors min-h-[48px]"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                to="/reservations"
                className="inline-flex items-center gap-2.5 px-7 py-4 border border-cream/70 text-cream text-xs uppercase tracking-[0.2em] font-medium rounded-sm hover:bg-cream hover:text-espresso transition-colors min-h-[48px]"
              >
                <span>Reserve Your Table</span>
              </Link>
            </div>

            <div className="mt-14 pt-8 border-t border-gold/25 grid grid-cols-3 gap-6 max-w-lg text-xs">
              {(content.heroStats || []).map((stat, idx) => (
                <div key={idx}>
                  <p className="font-serif text-2xl text-gold font-semibold">{stat.value}</p>
                  <p className="text-cream/70 uppercase tracking-[0.14em] mt-0.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Brand Introduction */}
      <section className="py-20 sm:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 relative">
              <div className="aspect-[4/3] rounded-sm overflow-hidden shadow-editorial border border-gold/30">
                <img
                  src={resolveMediaUrl(content.introImage)}
                  alt="Artisan barista pouring steamed milk microfoam over espresso"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block absolute -bottom-6 -right-6 bg-espresso text-cream p-6 rounded-sm border border-gold/40 max-w-xs shadow-editorial">
                <p className="font-serif italic text-xl text-gold">{content.introQuote}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-cream/70 mt-2">
                  The {settings.cafeName} Ethos
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                align="left"
                eyebrow={content.introEyebrow}
                title={content.introTitle}
              />
              <p className="text-espresso/80 leading-relaxed max-w-prose">
                {content.introParagraph1}
              </p>
              <p className="text-espresso/80 leading-relaxed max-w-prose">
                {content.introParagraph2}
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-espresso border-b border-gold pb-1.5 hover:text-coffee transition-colors"
                >
                  <span>Discover Our Story</span>
                  <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Signature Coffee Collection */}
      <section className="py-20 sm:py-24 bg-beige/45 border-y border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <SectionHeading
              align="left"
              eyebrow="Signature Coffee Collection"
              title="Botanical Roasts & Artisanal Pours"
              subtitle="Our hallmark espresso creations infused with damask rose, Piedmont hazelnut, and aromatic saffron."
            />
            <Link
              to="/menu?category=signature-coffee"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-espresso hover:text-coffee shrink-0"
            >
              <span>View Coffee Menu</span>
              <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {(loading ? [] : signatureCoffees).map((item) => (
              <article
                key={item._id}
                className="group bg-cream border border-gold/30 rounded-sm overflow-hidden shadow-card hover:shadow-editorial transition-all flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden relative">
                  <img
                    src={resolveMediaUrl(item.image)}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover lf-card-image"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 bg-espresso/90 text-gold text-[10px] uppercase tracking-[0.18em] rounded-sm">
                    House Signature
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-espresso mb-2">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-espresso/75 leading-relaxed mb-3">
                      {item.description}
                    </p>
                    {item.tastingNotes && (
                      <p className="font-serif italic text-base text-coffee">
                        Notes: {item.tastingNotes}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gold/25 flex items-center justify-between">
                    <span className="font-serif text-2xl font-semibold text-espresso">
                      {formatINR(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(item)}
                      disabled={!item.isAvailable}
                      className="px-4 py-2.5 bg-espresso text-cream text-xs uppercase tracking-[0.16em] rounded-sm hover:bg-coffee transition-colors min-h-[44px]"
                    >
                      {item.isAvailable ? 'Order Now' : 'Sold Out'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Menu Items */}
      <section className="py-20 sm:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Curated Delicacies"
            title="Featured Menu Creations"
            subtitle="From flaky patisserie and black truffle tagliatelle to refreshing espresso tonics — prepared fresh to order."
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={handleAddToCart}
                onInspect={setSelectedProduct}
              />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-medium rounded-sm hover:bg-coffee transition-colors min-h-[48px]"
            >
              <span>Browse Full Digital Menu</span>
              <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Our Philosophy & 7. Why Choose La Fiora */}
      <section className="py-20 sm:py-28 bg-espresso text-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pb-16 border-b border-gold/20">
            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                align="left"
                dark
                eyebrow={content.philosophyEyebrow}
                title={content.philosophyTitle}
              />
              <p className="text-cream/80 leading-relaxed max-w-prose">
                {content.philosophyBody}
              </p>
              <p className="font-serif italic text-2xl text-gold pt-2">
                {content.philosophyQuote}
              </p>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="aspect-[4/3] rounded-sm overflow-hidden border border-gold/25">
                <img
                  src={resolveMediaUrl(content.philosophyImage1)}
                  alt="Macro view of freshly roasted single-origin Arabica coffee beans"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] rounded-sm overflow-hidden border border-gold/25 mt-6">
                <img
                  src={resolveMediaUrl(content.philosophyImage2)}
                  alt="Three-tiered European patisserie stand with gold leaf chocolate tarts and tiramisu"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 7. Why Choose La Fiora */}
          <div className="pt-16">
            <SectionHeading
              dark
              eyebrow={`Why Choose ${settings.cafeName}`}
              title="The Four Pillars of Our Maison"
            />
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(content.pillars || []).map((pillar, idx) => {
                const Icon = ICON_MAP[pillar.icon] || Coffee;
                return (
                  <div
                    key={`${pillar.title}-${idx}`}
                    className="p-6 border border-gold/25 rounded-sm bg-white/[0.03] hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="w-11 h-11 rounded-full border border-gold/45 flex items-center justify-center text-gold mb-5">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-cream mb-2">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-cream/75 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Cafe Interior Showcase (Powered dynamically by MongoDB Gallery) */}
      <section className="py-20 sm:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Cafe Interior Showcase"
            title="Architectural Warmth & Botanical Serenity"
            subtitle="Choose between our candlelit Grand Salon, the marble Espresso Bar, or our sunlit olive-tree Courtyard Terrace."
          />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 relative aspect-[16/10] rounded-sm overflow-hidden border border-gold/30 shadow-editorial group">
              <img
                src={resolveMediaUrl(primaryInterior?.imageUrl || '/images/interior-salon.jpg')}
                alt={primaryInterior?.title || 'La Fiora Grand Salon'}
                loading="lazy"
                className="w-full h-full object-cover lf-card-image"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-espresso/85 via-espresso/45 to-transparent text-cream">
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  {primaryInterior?.category || 'Indoor Salon'}
                </span>
                <h3 className="font-serif text-2xl font-semibold mt-1">
                  {primaryInterior?.title || 'Venetian Plaster & Arched Mirrors'}
                </h3>
              </div>
            </div>

            <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto rounded-sm overflow-hidden border border-gold/30 shadow-editorial group">
              <img
                src={resolveMediaUrl(secondaryInterior?.imageUrl || '/images/courtyard-terrace.jpg')}
                alt={secondaryInterior?.title || 'Garden Courtyard Terrace'}
                loading="lazy"
                className="w-full h-full object-cover lf-card-image"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-espresso/85 via-espresso/45 to-transparent text-cream">
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  Garden Courtyard
                </span>
                <h3 className="font-serif text-2xl font-semibold mt-1">
                  {secondaryInterior?.title || 'Dappled Light & Olive Trees'}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Customer Testimonials */}
      <section className="py-20 sm:py-24 bg-beige/45 border-y border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Guest Chronicles"
            title="Words From Our Table"
            subtitle="Reflections shared by guests who spent unhurried mornings and golden evenings with us."
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-7">
            {reviews.map((rev) => (
              <blockquote
                key={rev._id}
                className="bg-cream border border-gold/30 p-7 rounded-sm shadow-card flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <StarDisplay rating={rev.rating} />
                    <Quote className="w-5 h-5 text-gold/70" aria-hidden="true" />
                  </div>
                  {rev.title && (
                    <h3 className="font-serif text-xl font-semibold text-espresso mb-2">
                      “{rev.title}”
                    </h3>
                  )}
                  <p className="text-sm text-espresso/80 leading-relaxed">{rev.comment}</p>
                </div>

                <footer className="pt-4 border-t border-gold/25 flex items-center justify-between text-xs">
                  <span className="font-semibold text-espresso tracking-wide">
                    {rev.customerName}
                  </span>
                  <span className="uppercase tracking-[0.16em] text-coffee">
                    {rev.visitType}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-espresso border-b border-gold pb-1.5 hover:text-coffee"
            >
              <span>Read All Reviews or Leave Yours</span>
              <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Instagram Gallery */}
      <section className="py-20 sm:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <SectionHeading
              align="left"
              eyebrow={settings.instagramHandle || '@lafiora.cafe'}
              title="Moments Captured in Bloom"
              subtitle="Follow our daily roastery pours, seasonal patisserie plates, and sunlit mornings."
            />
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-espresso hover:text-coffee shrink-0"
            >
              <Instagram className="w-4 h-4 text-gold" aria-hidden="true" />
              <span>Open Full Gallery</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {gallery.map((item, idx) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Preview ${item.title}`}
                className="group relative aspect-square overflow-hidden rounded-sm border border-gold/30 bg-beige/40 text-left"
              >
                <img
                  src={resolveMediaUrl(item.imageUrl)}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover lf-card-image"
                />
                <span className="absolute inset-0 bg-espresso/0 group-hover:bg-espresso/45 transition-colors flex items-end p-3">
                  <span className="text-[11px] text-cream font-medium opacity-0 group-hover:opacity-100 transition-opacity line-clamp-2">
                    {item.title}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Newsletter Section */}
      <section className="py-20 bg-beige/65 border-t border-gold/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-[11px] uppercase tracking-[0.26em] text-coffee font-semibold">
            Seasonal Dispatches
          </span>
          <h2 className="lf-section-title font-serif font-semibold text-espresso mt-2 mb-3">
            {content.newsletterHeading}
          </h2>
          <p className="text-sm sm:text-base text-espresso/75 mb-8">
            {content.newsletterDescription}
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
          >
            <label htmlFor="newsletter-email" className="visually-hidden">
              Email address for La Fiora seasonal dispatches
            </label>
            <input
              id="newsletter-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="lf-input flex-1 px-4 py-3.5 bg-white border border-espresso/20 rounded-sm text-espresso placeholder:text-espresso/45 min-h-[48px]"
            />
            <button
              type="submit"
              disabled={newsletterLoading}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-medium rounded-sm hover:bg-coffee transition-colors min-h-[48px] disabled:opacity-60"
            >
              <span>{newsletterLoading ? 'Subscribing…' : 'Subscribe'}</span>
              <Send className="w-4 h-4 text-gold" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>

      {/* Product Details Modal */}
      <ProductDetailModal
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Lightbox Modal */}
      <ModalDialog
        open={Boolean(activeLightbox)}
        onClose={() => setLightboxIndex(-1)}
        title={activeLightbox?.title}
        maxWidthClass="max-w-4xl"
        dark
      >
        {activeLightbox && (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] bg-black/40 rounded-sm overflow-hidden border border-gold/25">
              <img
                src={resolveMediaUrl(activeLightbox.imageUrl)}
                alt={activeLightbox.title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold">
                  {activeLightbox.category}
                </span>
                {activeLightbox.caption && (
                  <p className="text-sm text-cream/80 mt-1">{activeLightbox.caption}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous gallery image"
                  onClick={() =>
                    setLightboxIndex((i) => (i - 1 + gallery.length) % gallery.length)
                  }
                  className="p-2.5 border border-gold/40 text-gold rounded-sm hover:bg-gold hover:text-espresso transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next gallery image"
                  onClick={() => setLightboxIndex((i) => (i + 1) % gallery.length)}
                  className="p-2.5 border border-gold/40 text-gold rounded-sm hover:bg-gold hover:text-espresso transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
