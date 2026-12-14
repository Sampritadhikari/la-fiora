import { useState, useEffect, useCallback } from 'react';
import { Trash2, CheckCircle2, MailOpen, Mail, Users } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../utils/formatters';

export default function AdminMessagesPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('inquiries');
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [msgRes, subRes] = await Promise.all([
        api.get('/contact'),
        api.get('/contact/newsletter'),
      ]);
      setMessages(msgRes.data || []);
      setSubscribers(subRes.data || []);
    } catch {
      showToast('Failed to load inquiries and subscribers.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/contact/${id}/status`, { status });
      showToast(data.message);
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? data.contactMessage : m))
      );
    } catch {
      showToast('Could not update message status.', 'error');
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm('Delete this inquiry message?')) return;
    try {
      const { data } = await api.delete(`/contact/${id}`);
      showToast(data.message);
      setMessages((prev) => prev.filter((m) => m._id !== id));
    } catch {
      showToast('Could not delete message.', 'error');
    }
  };

  const deleteSubscriber = async (id) => {
    if (!window.confirm('Remove this newsletter subscriber?')) return;
    try {
      const { data } = await api.delete(`/contact/newsletter/${id}`);
      showToast(data.message);
      setSubscribers((prev) => prev.filter((s) => s._id !== id));
    } catch {
      showToast('Could not remove subscriber.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Contact Messages & Dispatches
        </h1>
        <p className="text-sm text-coffee">
          Manage concierge inquiries and newsletter subscribers stored in MongoDB.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gold/25 pb-3" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'inquiries'}
          onClick={() => setTab('inquiries')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-sm border ${
            tab === 'inquiries'
              ? 'bg-espresso text-gold border-espresso'
              : 'bg-white text-espresso border-gold/30 hover:bg-beige/50'
          }`}
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          <span>Contact Inquiries ({messages.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'subscribers'}
          onClick={() => setTab('subscribers')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-sm border ${
            tab === 'subscribers'
              ? 'bg-espresso text-gold border-espresso'
              : 'bg-white text-espresso border-gold/30 hover:bg-beige/50'
          }`}
        >
          <Users className="w-4 h-4" aria-hidden="true" />
          <span>Newsletter Subscribers ({subscribers.length})</span>
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-coffee">Loading…</p>
      ) : tab === 'inquiries' ? (
        messages.length === 0 ? (
          <div className="bg-white border border-gold/30 rounded-sm p-12 text-center text-coffee">
            No contact inquiries received yet.
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <article
                key={msg._id}
                className="bg-white border border-gold/30 rounded-sm p-6 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="font-serif text-2xl font-semibold text-espresso">
                        {msg.subject}
                      </h2>
                      <StatusBadge status={msg.status} />
                    </div>
                    <p className="text-xs text-coffee mt-0.5">
                      From <strong>{msg.name}</strong> ({msg.email}
                      {msg.phone ? ` · ${msg.phone}` : ''}) · {formatDateTime(msg.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {msg.status === 'New' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(msg._id, 'Read')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-gold/40 text-xs uppercase tracking-wider rounded-sm hover:bg-beige/60"
                      >
                        <MailOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark Read</span>
                      </button>
                    )}
                    {msg.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(msg._id, 'Resolved')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 text-white text-xs uppercase tracking-wider rounded-sm hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Resolve</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteMessage(msg._id)}
                      aria-label="Delete message"
                      className="p-2 text-red-700 hover:bg-red-50 rounded-sm"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-espresso/85 leading-relaxed bg-cream/60 p-4 rounded-sm border border-gold/20">
                  {msg.message}
                </p>
              </article>
            ))}
          </div>
        )
      ) : subscribers.length === 0 ? (
        <div className="bg-white border border-gold/30 rounded-sm p-12 text-center text-coffee">
          No newsletter subscribers yet.
        </div>
      ) : (
        <div className="bg-white border border-gold/30 rounded-sm shadow-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-beige/40 border-b border-gold/25 text-xs uppercase tracking-[0.14em] text-coffee">
              <tr>
                <th className="p-4">Subscriber Email</th>
                <th className="p-4">Subscribed On</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {subscribers.map((sub) => (
                <tr key={sub._id} className="hover:bg-cream/40">
                  <td className="p-4 font-medium text-espresso">{sub.email}</td>
                  <td className="p-4 text-coffee">{formatDateTime(sub.createdAt)}</td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteSubscriber(sub._id)}
                      aria-label={`Remove subscriber ${sub.email}`}
                      className="p-2 text-red-700 hover:bg-red-50 rounded-sm"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
