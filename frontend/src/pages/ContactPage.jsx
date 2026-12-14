import { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  Instagram,
  Facebook,
  Twitter,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const whatsappHref = `https://wa.me/${String(settings.whatsappNumber || '919800000000').replace(
    /[^\d]/g,
    ''
  )}?text=${encodeURIComponent('Bonjour La Fiora Concierge, I would like to inquire about...')}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      showToast(data.message);
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream pb-24">
      <section className="bg-espresso text-cream py-16 sm:py-20 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-[0.28em] text-gold font-medium">
            Concierge & Inquiries
          </span>
          <h1 className="lf-hero-title font-serif font-semibold mt-3 mb-4">
            Contact La Fiora
          </h1>
          <p className="text-sm sm:text-base text-cream/80 max-w-2xl mx-auto">
            Private salon buyouts, bespoke gifting hampers, dietary inquiries, or reservations—our
            concierge desk responds promptly.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-gold/30 rounded-sm p-7 shadow-card space-y-6">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-serif text-3xl font-semibold text-espresso">
                  Maison Details
                </h2>
                <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 bg-beige text-coffee rounded-sm">
                  Editable in Admin
                </span>
              </div>

              <ul className="space-y-5 text-sm text-espresso/85">
                <li className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-coffee mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium">
                      Cafe Address
                    </span>
                    <p className="mt-0.5">
                      {settings.addressLine1}
                      <br />
                      {settings.addressLine2}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-coffee mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium">
                      Phone Number
                    </span>
                    <p className="mt-0.5">{settings.phone}</p>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-coffee mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium">
                      Email
                    </span>
                    <p className="mt-0.5">{settings.email}</p>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-coffee mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium">
                      Opening Hours
                    </span>
                    <p className="mt-0.5">{settings.weekdayHours}</p>
                    <p>{settings.weekendHours}</p>
                  </div>
                </li>
              </ul>

              <div className="pt-4 border-t border-gold/25 space-y-4">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 bg-[#256D4B] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded-sm hover:bg-[#1E593D] transition-colors min-h-[48px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Message on WhatsApp Concierge</span>
                </a>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs uppercase tracking-[0.18em] text-coffee">
                    Follow Us
                  </span>
                  <div className="flex items-center gap-2.5">
                    <a
                      href={settings.instagramUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="La Fiora Instagram"
                      className="p-2.5 border border-gold/40 rounded-full text-espresso hover:bg-espresso hover:text-gold transition-colors"
                    >
                      <Instagram className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <a
                      href={settings.facebookUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="La Fiora Facebook"
                      className="p-2.5 border border-gold/40 rounded-full text-espresso hover:bg-espresso hover:text-gold transition-colors"
                    >
                      <Facebook className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <a
                      href={settings.twitterUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="La Fiora X"
                      className="p-2.5 border border-gold/40 rounded-full text-espresso hover:bg-espresso hover:text-gold transition-colors"
                    >
                      <Twitter className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-gold/30 rounded-sm p-7 sm:p-10 shadow-editorial">
            <h2 className="font-serif text-3xl font-semibold text-espresso mb-1">
              Write to Our Team
            </h2>
            <p className="text-sm text-espresso/70 mb-6">
              For bespoke events, pastry pre-orders, or feedback, complete the form below.
            </p>

            {sent && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-sm text-sm"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
                <span>
                  Your message has been logged with our concierge team. Thank you for reaching out
                  to La Fiora.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Email Address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Phone (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 98000 00000"
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Subject <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    placeholder="Private event / Catering / Inquiry"
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                >
                  Message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="How may we make your upcoming visit memorable?"
                  className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[48px] disabled:opacity-60"
              >
                <Send className="w-4 h-4 text-gold" aria-hidden="true" />
                <span>{submitting ? 'Sending…' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Interactive Location Map */}
        <section className="bg-white border border-gold/30 rounded-sm overflow-hidden shadow-card">
          <div className="px-6 py-4 border-b border-gold/25 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                Location Map
              </h2>
              <p className="text-xs text-coffee">
                {settings.addressLine1}, {settings.addressLine2}
              </p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${settings.addressLine1 || ''} ${settings.addressLine2 || ''}`.trim()
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs uppercase tracking-[0.16em] font-medium text-espresso underline hover:text-coffee"
            >
              Open in Google Maps
            </a>
          </div>
          <div className="w-full h-80 sm:h-96 bg-beige/40">
            <iframe
              title="La Fiora Cafe Location Map"
              src={
                settings.mapEmbedUrl ||
                'https://www.openstreetmap.org/export/embed.html?bbox=72.820%2C19.050%2C72.845%2C19.070&layer=mapnik'
              }
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
