import { useState, useEffect, useCallback } from 'react';
import { Quote, Send, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StarDisplay, StarRatingInput } from '../components/StarRating';
import { formatDate } from '../utils/formatters';

const VISIT_FILTERS = ['All', 'Dine-In', 'Coffee Tasting', 'Dessert & Tea', 'Takeaway'];

export default function ReviewsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    averageRating: 5.0,
    distribution: [],
  });
  const [visitFilter, setVisitFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    rating: 5,
    title: '',
    visitType: 'Dine-In',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        customerEmail: prev.customerEmail || user.email || '',
      }));
    }
  }, [user]);

  const loadReviews = useCallback(async () => {
    try {
      const { data } = await api.get('/reviews', {
        params: { visitType: visitFilter, sort: sortBy },
      });
      setReviews(data?.reviews || []);
      setSummary(
        data?.summary || { total: 0, averageRating: 5.0, distribution: [] }
      );
    } catch {
      // ignore gracefully
    } finally {
      setLoading(false);
    }
  }, [visitFilter, sortBy]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.comment.trim().length < 10) {
      showToast('Please write at least 10 characters for your review.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/reviews', form);
      showToast(data.message);
      setSubmittedNotice(true);
      setForm((prev) => ({ ...prev, title: '', comment: '', rating: 5 }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream pb-24">
      <section className="bg-espresso text-cream py-16 sm:py-20 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-[0.28em] text-gold font-medium">
            Guest Chronicles
          </span>
          <h1 className="lf-hero-title font-serif font-semibold mt-3 mb-4">
            Reviews & Reflections
          </h1>
          <p className="text-sm sm:text-base text-cream/80 max-w-2xl mx-auto">
            Read verified stories from our salon guests or share your experience with our roasters
            and patisserie chefs.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-14">
        {/* Rating Overview + Review Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-gold/30 rounded-sm p-7 shadow-card space-y-6">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-coffee font-medium">
                Overall Salon Rating
              </span>
              <div className="flex items-end gap-4 mt-2">
                <span className="font-serif text-6xl font-semibold text-espresso leading-none">
                  {Number(summary.averageRating || 5).toFixed(1)}
                </span>
                <div className="pb-1 space-y-1">
                  <StarDisplay rating={summary.averageRating} size="lg" />
                  <p className="text-xs text-espresso/70">
                    Based on {summary.total} published guest {summary.total === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-gold/25">
              {(summary.distribution || []).map((row) => (
                <div key={row.stars} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-medium text-espresso">{row.stars} Stars</span>
                  <div className="flex-1 h-2 bg-beige/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold transition-all"
                      style={{ width: `${row.percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-coffee">{row.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-gold/30 rounded-sm p-7 sm:p-8 shadow-editorial">
            <h2 className="font-serif text-3xl font-semibold text-espresso mb-1">
              Share Your Experience
            </h2>
            <p className="text-sm text-espresso/70 mb-6">
              Every reflection helps our culinary team refine every pour and pastry.
            </p>

            {submittedNotice && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-sm"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
                <span>
                  Merci! Your review has been received and will appear publicly once approved by
                  our salon curator.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <span className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5">
                  Your Rating
                </span>
                <StarRatingInput
                  value={form.rating}
                  onChange={(val) => setForm((p) => ({ ...p, rating: val }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="rev-name"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Your Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.customerName}
                    onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm min-h-[46px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rev-visit"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Experience Type
                  </label>
                  <select
                    id="rev-visit"
                    value={form.visitType}
                    onChange={(e) => setForm((p) => ({ ...p, visitType: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm min-h-[46px]"
                  >
                    <option value="Dine-In">Dine-In</option>
                    <option value="Coffee Tasting">Coffee Tasting</option>
                    <option value="Dessert & Tea">Dessert & Tea</option>
                    <option value="Takeaway">Takeaway</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rev-title"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                >
                  Headline
                </label>
                <input
                  id="rev-title"
                  type="text"
                  maxLength={120}
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="E.g. Unforgettable rose latte & tranquil terrace"
                  className="w-full px-3.5 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm min-h-[46px]"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-comment"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                >
                  Your Reflection <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="rev-comment"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={1000}
                  value={form.comment}
                  onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                  placeholder="Tell us about the coffee, pastries, or atmosphere…"
                  className="w-full px-3.5 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-medium rounded-sm hover:bg-coffee transition-colors min-h-[48px] disabled:opacity-60"
              >
                <Send className="w-4 h-4 text-gold" aria-hidden="true" />
                <span>{submitting ? 'Submitting…' : 'Submit Review'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Published Guest Reviews Grid with Live Filter & Sort */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-3xl font-semibold text-espresso">
              Published Guest Testimonials
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-1.5">
                {VISIT_FILTERS.map((vf) => (
                  <button
                    key={vf}
                    type="button"
                    onClick={() => setVisitFilter(vf)}
                    className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] rounded-sm border transition-colors ${
                      visitFilter === vf
                        ? 'bg-espresso text-gold border-espresso'
                        : 'bg-white text-espresso border-gold/30 hover:bg-beige/50'
                    }`}
                  >
                    {vf}
                  </button>
                ))}
              </div>

              <select
                aria-label="Sort reviews"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 bg-white border border-espresso/20 rounded-sm text-xs"
              >
                <option value="newest">Newest First</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-56 bg-white/70 border border-gold/20 rounded-sm animate-pulse"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <p className="text-espresso/75">
              No published guest testimonials matching this filter yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="bg-white border border-gold/25 rounded-sm p-6 shadow-card flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <StarDisplay rating={rev.rating} />
                      <Quote className="w-4 h-4 text-gold/75" aria-hidden="true" />
                    </div>
                    {rev.title && (
                      <h3 className="font-serif text-xl font-semibold text-espresso">
                        “{rev.title}”
                      </h3>
                    )}
                    <p className="text-sm text-espresso/80 leading-relaxed">{rev.comment}</p>
                  </div>

                  <div className="pt-3 border-t border-gold/20 flex items-center justify-between text-xs text-coffee">
                    <span className="font-semibold text-espresso">{rev.customerName}</span>
                    <span>
                      {rev.visitType} · {formatDate(rev.createdAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
