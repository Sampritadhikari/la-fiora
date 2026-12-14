import { useState, useEffect, useCallback } from 'react';
import { Check, EyeOff, Trash2, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { StarDisplay } from '../components/StarRating';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/formatters';

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    try {
      const { data } = await api.get('/reviews/all');
      setReviews(data || []);
    } catch {
      showToast('Failed to load reviews.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const toggleReview = async (review, patch) => {
    try {
      const { data } = await api.put(`/reviews/${review._id}/approve`, patch);
      showToast(data.message);
      setReviews((prev) => prev.map((r) => (r._id === review._id ? data.review : r)));
    } catch {
      showToast('Could not update review.', 'error');
    }
  };

  const deleteReview = async (review) => {
    if (!window.confirm(`Delete review by ${review.customerName}?`)) return;
    try {
      const { data } = await api.delete(`/reviews/${review._id}`);
      showToast(data.message);
      setReviews((prev) => prev.filter((r) => r._id !== review._id));
    } catch {
      showToast('Could not delete review.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Review Moderation
        </h1>
        <p className="text-sm text-coffee">
          Approve guest reflections for public display, feature highlights on the homepage, or
          remove inappropriate posts.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-coffee">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-coffee">No customer reviews yet.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <article
              key={rev._id}
              className="bg-white border border-gold/30 rounded-sm p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <StarDisplay rating={rev.rating} />
                  <StatusBadge status={rev.isApproved ? 'Approved' : 'Pending'} />
                  {rev.isFeatured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-espresso text-gold text-xs rounded-full">
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      Homepage Featured
                    </span>
                  )}
                </div>

                {rev.title && (
                  <h2 className="font-serif text-xl font-semibold text-espresso">
                    “{rev.title}”
                  </h2>
                )}
                <p className="text-sm text-espresso/85 leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-coffee">
                  By <strong>{rev.customerName}</strong> · {rev.visitType} ·{' '}
                  {formatDate(rev.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleReview(rev, { isApproved: !rev.isApproved })}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-wider font-medium rounded-sm border ${
                    rev.isApproved
                      ? 'border-amber-300 text-amber-900 hover:bg-amber-50'
                      : 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {rev.isApproved ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Approve</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleReview(rev, {
                      isApproved: true,
                      isFeatured: !rev.isFeatured,
                    })
                  }
                  className="px-3.5 py-2 border border-gold/50 text-espresso text-xs uppercase tracking-wider rounded-sm hover:bg-beige/60"
                >
                  {rev.isFeatured ? 'Unfeature' : 'Feature'}
                </button>

                <button
                  type="button"
                  onClick={() => deleteReview(rev)}
                  aria-label={`Delete review by ${rev.customerName}`}
                  className="p-2 text-red-700 hover:bg-red-50 rounded-sm border border-red-200"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
