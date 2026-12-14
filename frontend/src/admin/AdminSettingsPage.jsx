import { useState, useEffect, useCallback } from 'react';
import { Save, Upload, Plus, Pencil, Trash2, Settings, FileText, Users } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import ModalDialog from '../components/ModalDialog';

export default function AdminSettingsPage() {
  const { settings, setSettings, content, setContent, refreshSettings } = useSettings();
  const { showToast } = useToast();

  const [tab, setTab] = useState('general');

  // General Settings & Reservation Config
  const [form, setForm] = useState({
    ...settings,
    slotsInput: (settings.reservationSlots || []).join(', '),
    seatingInput: (settings.seatingOptions || []).join(', '),
  });
  const [logoFile, setLogoFile] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Editorial Site Content (CMS)
  const [cmsForm, setCmsForm] = useState(content);
  const [savingCms, setSavingCms] = useState(false);

  // Team Members CRUD
  const [team, setTeam] = useState([]);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [memberForm, setMemberForm] = useState({
    name: '',
    role: '',
    bio: '',
    image: '/images/hot-coffee-barista.jpg',
    displayOrder: '0',
    isActive: true,
  });
  const [memberFile, setMemberFile] = useState(null);
  const [savingMember, setSavingMember] = useState(false);

  useEffect(() => {
    setForm({
      ...settings,
      slotsInput: (settings.reservationSlots || []).join(', '),
      seatingInput: (settings.seatingOptions || []).join(', '),
    });
  }, [settings]);

  useEffect(() => {
    setCmsForm(content);
  }, [content]);

  const loadTeam = useCallback(async () => {
    try {
      const { data } = await api.get('/team?all=true');
      setTeam(data || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const handleChange = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const fd = new FormData();
      const fields = [
        'cafeName',
        'tagline',
        'logoUrl',
        'phone',
        'whatsappNumber',
        'email',
        'addressLine1',
        'addressLine2',
        'weekdayHours',
        'weekendHours',
        'mapEmbedUrl',
        'instagramUrl',
        'facebookUrl',
        'twitterUrl',
        'pinterestUrl',
        'instagramHandle',
        'footerDescription',
        'taxPercentage',
        'deliveryFee',
        'freeDeliveryThreshold',
        'deliverySupported',
        'maxBookingsPerSlot',
      ];

      fields.forEach((f) => {
        if (form[f] !== undefined) fd.append(f, String(form[f]));
      });
      if (form.slotsInput !== undefined) {
        fd.append('reservationSlots', form.slotsInput);
      }
      if (form.seatingInput !== undefined) {
        fd.append('seatingOptions', form.seatingInput);
      }
      if (logoFile) fd.append('logo', logoFile);

      const { data } = await api.put('/settings', fd);
      setSettings(data.settings);
      await refreshSettings();
      setLogoFile(null);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveCms = async (e) => {
    e.preventDefault();
    setSavingCms(true);
    try {
      const { data } = await api.put('/content', cmsForm);
      setContent(data.content);
      await refreshSettings();
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update editorial content.', 'error');
    } finally {
      setSavingCms(false);
    }
  };

  const openAddMember = () => {
    setEditingMember(null);
    setMemberForm({
      name: '',
      role: '',
      bio: '',
      image: '/images/hot-coffee-barista.jpg',
      displayOrder: String(team.length + 1),
      isActive: true,
    });
    setMemberFile(null);
    setTeamModalOpen(true);
  };

  const openEditMember = (m) => {
    setEditingMember(m);
    setMemberForm({
      name: m.name,
      role: m.role,
      bio: m.bio,
      image: m.image,
      displayOrder: String(m.displayOrder ?? 0),
      isActive: Boolean(m.isActive),
    });
    setMemberFile(null);
    setTeamModalOpen(true);
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    setSavingMember(true);
    try {
      const fd = new FormData();
      Object.entries(memberForm).forEach(([k, v]) => fd.append(k, String(v)));
      if (memberFile) fd.append('image', memberFile);

      if (editingMember) {
        const { data } = await api.put(`/team/${editingMember._id}`, fd);
        showToast(data.message);
      } else {
        const { data } = await api.post('/team', fd);
        showToast(data.message);
      }
      setTeamModalOpen(false);
      await loadTeam();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save team member.', 'error');
    } finally {
      setSavingMember(false);
    }
  };

  const handleDeleteMember = async (m) => {
    if (!window.confirm(`Remove ${m.name} from the team?`)) return;
    try {
      const { data } = await api.delete(`/team/${m._id}`);
      showToast(data.message);
      setTeam((prev) => prev.filter((item) => item._id !== m._id));
    } catch {
      showToast('Could not delete team member.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Cafe Settings & Editorial CMS
        </h1>
        <p className="text-sm text-coffee">
          Manage live storefront branding, reservation slots, Home/About copy, and artisan team members.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gold/25 pb-3" role="tablist">
        {[
          { id: 'general', label: 'Brand, Contact & Slots', icon: Settings },
          { id: 'content', label: 'Home & About Content (CMS)', icon: FileText },
          { id: 'team', label: `Our Team (${team.length})`, icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-sm border ${
                tab === item.id
                  ? 'bg-espresso text-gold border-espresso'
                  : 'bg-white text-espresso border-gold/30 hover:bg-beige/50'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'general' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-gold/30 rounded-sm p-6 sm:p-8 shadow-card space-y-6"
        >
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso border-b border-gold/25 pb-2">
              Brand & Identity
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="set-name"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Cafe Name
                </label>
                <input
                  id="set-name"
                  type="text"
                  value={form.cafeName || ''}
                  onChange={(e) => handleChange('cafeName', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-tagline"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Tagline
                </label>
                <input
                  id="set-tagline"
                  type="text"
                  value={form.tagline || ''}
                  onChange={(e) => handleChange('tagline', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-logo"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Custom Logo URL (Default: /images/la-fiora-logo.png)
                </label>
                <input
                  id="set-logo"
                  type="text"
                  value={form.logoUrl || ''}
                  onChange={(e) => handleChange('logoUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <span className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Or Upload Logo Image
                </span>
                <label className="flex items-center gap-2 px-3.5 py-2.5 bg-cream/40 border border-dashed border-espresso/35 rounded-sm cursor-pointer min-h-[44px] text-xs">
                  <Upload className="w-4 h-4 text-coffee shrink-0" aria-hidden="true" />
                  <span className="truncate">{logoFile ? logoFile.name : 'Choose logo file…'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="set-footer-desc"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Footer Brand Summary
                </label>
                <input
                  id="set-footer-desc"
                  type="text"
                  value={form.footerDescription || ''}
                  onChange={(e) => handleChange('footerDescription', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso border-b border-gold/25 pb-2">
              Contact, Address & Hours
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="set-phone"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="set-phone"
                  type="text"
                  value={form.phone || ''}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-wa"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  WhatsApp Digits
                </label>
                <input
                  id="set-wa"
                  type="text"
                  value={form.whatsappNumber || ''}
                  onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-email"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Concierge Email
                </label>
                <input
                  id="set-email"
                  type="email"
                  value={form.email || ''}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-addr1"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Address Line 1
                </label>
                <input
                  id="set-addr1"
                  type="text"
                  value={form.addressLine1 || ''}
                  onChange={(e) => handleChange('addressLine1', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-addr2"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  City & Postal
                </label>
                <input
                  id="set-addr2"
                  type="text"
                  value={form.addressLine2 || ''}
                  onChange={(e) => handleChange('addressLine2', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-wkday"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Weekday Hours
                </label>
                <input
                  id="set-wkday"
                  type="text"
                  value={form.weekdayHours || ''}
                  onChange={(e) => handleChange('weekdayHours', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-wknd"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Weekend Hours
                </label>
                <input
                  id="set-wknd"
                  type="text"
                  value={form.weekendHours || ''}
                  onChange={(e) => handleChange('weekendHours', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-ig-handle"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Instagram Handle
                </label>
                <input
                  id="set-ig-handle"
                  type="text"
                  value={form.instagramHandle || ''}
                  onChange={(e) => handleChange('instagramHandle', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso border-b border-gold/25 pb-2">
              Reservations, Social Links & Checkout Rules
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="set-slots"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Reservation Time Slots (comma-separated)
                </label>
                <input
                  id="set-slots"
                  type="text"
                  value={form.slotsInput || ''}
                  onChange={(e) => handleChange('slotsInput', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-seating"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Seating Zones (comma-separated)
                </label>
                <input
                  id="set-seating"
                  type="text"
                  value={form.seatingInput || ''}
                  onChange={(e) => handleChange('seatingInput', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-max-slot"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Max Tables Per Time Slot
                </label>
                <input
                  id="set-max-slot"
                  type="number"
                  min="1"
                  max="100"
                  value={form.maxBookingsPerSlot ?? 8}
                  onChange={(e) => handleChange('maxBookingsPerSlot', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-tax"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  GST / Tax Rate (%)
                </label>
                <input
                  id="set-tax"
                  type="number"
                  min="0"
                  max="30"
                  value={form.taxPercentage ?? 5}
                  onChange={(e) => handleChange('taxPercentage', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-deliv-fee"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Delivery Fee (₹)
                </label>
                <input
                  id="set-deliv-fee"
                  type="number"
                  min="0"
                  value={form.deliveryFee ?? 60}
                  onChange={(e) => handleChange('deliveryFee', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-free-thresh"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Free Delivery Above (₹)
                </label>
                <input
                  id="set-free-thresh"
                  type="number"
                  min="0"
                  value={form.freeDeliveryThreshold ?? 1200}
                  onChange={(e) => handleChange('freeDeliveryThreshold', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-ig"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Instagram URL
                </label>
                <input
                  id="set-ig"
                  type="url"
                  value={form.instagramUrl || ''}
                  onChange={(e) => handleChange('instagramUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-fb"
                  className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1"
                >
                  Facebook URL
                </label>
                <input
                  id="set-fb"
                  type="url"
                  value={form.facebookUrl || ''}
                  onChange={(e) => handleChange('facebookUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm min-h-[44px]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={Boolean(form.deliverySupported)}
                onChange={(e) => handleChange('deliverySupported', e.target.checked)}
                className="accent-[#30211B] w-4 h-4"
              />
              <span>Enable Courier Delivery (Cash on Delivery)</span>
            </label>
          </section>

          <div className="pt-4 border-t border-gold/25">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.18em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[48px] disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-gold" aria-hidden="true" />
              <span>{savingSettings ? 'Saving Settings…' : 'Save Storefront Settings'}</span>
            </button>
          </div>
        </form>
      )}

      {tab === 'content' && (
        <form
          onSubmit={handleSaveCms}
          className="bg-white border border-gold/30 rounded-sm p-6 sm:p-8 shadow-card space-y-6"
        >
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso border-b border-gold/25 pb-2">
              Home Hero & Introduction
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Hero Heading
                </label>
                <input
                  type="text"
                  value={cmsForm.heroHeading || ''}
                  onChange={(e) => setCmsForm((p) => ({ ...p, heroHeading: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Hero Image Path / URL
                </label>
                <input
                  type="text"
                  value={cmsForm.heroImage || ''}
                  onChange={(e) => setCmsForm((p) => ({ ...p, heroImage: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Hero Description
                </label>
                <textarea
                  rows={2}
                  value={cmsForm.heroDescription || ''}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, heroDescription: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Brand Intro Heading
                </label>
                <input
                  type="text"
                  value={cmsForm.introTitle || ''}
                  onChange={(e) => setCmsForm((p) => ({ ...p, introTitle: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Brand Intro Quote
                </label>
                <input
                  type="text"
                  value={cmsForm.introQuote || ''}
                  onChange={(e) => setCmsForm((p) => ({ ...p, introQuote: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Brand Intro Story
                </label>
                <textarea
                  rows={2}
                  value={cmsForm.introParagraph1 || ''}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, introParagraph1: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso border-b border-gold/25 pb-2">
              Philosophy & About Us Sections
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Philosophy Title
                </label>
                <input
                  type="text"
                  value={cmsForm.philosophyTitle || ''}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, philosophyTitle: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  About Hero Title
                </label>
                <input
                  type="text"
                  value={cmsForm.aboutHeroTitle || ''}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, aboutHeroTitle: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Mission Statement
                </label>
                <textarea
                  rows={2}
                  value={cmsForm.aboutMissionText || ''}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, aboutMissionText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                  Vision Statement
                </label>
                <textarea
                  rows={2}
                  value={cmsForm.aboutVisionText || ''}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, aboutVisionText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-cream/40 border border-espresso/20 rounded-sm"
                />
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={savingCms}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.18em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[48px] disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-gold" aria-hidden="true" />
            <span>{savingCms ? 'Saving Content…' : 'Publish Editorial Content'}</span>
          </button>
        </form>
      )}

      {tab === 'team' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <p className="text-sm text-coffee">
              Manage the culinary directors, roasters, and pastry chefs displayed on the About Us page.
            </p>
            <button
              type="button"
              onClick={openAddMember}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-coffee"
            >
              <Plus className="w-4 h-4 text-gold" aria-hidden="true" />
              <span>Add Team Member</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {team.map((member) => (
              <article
                key={member._id}
                className="bg-white border border-gold/30 rounded-sm overflow-hidden shadow-card flex flex-col"
              >
                <div className="aspect-[4/3] bg-beige/40 overflow-hidden">
                  <img
                    src={resolveMediaUrl(member.image)}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-coffee font-medium">
                      {member.role}
                    </span>
                    <h2 className="font-serif text-2xl font-semibold text-espresso mt-0.5">
                      {member.name}
                    </h2>
                    <p className="text-xs text-espresso/75 mt-2 leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-gold/20">
                    <button
                      type="button"
                      onClick={() => openEditMember(member)}
                      aria-label={`Edit ${member.name}`}
                      className="p-2 text-espresso hover:bg-beige rounded-sm"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMember(member)}
                      aria-label={`Remove ${member.name}`}
                      className="p-2 text-red-700 hover:bg-red-50 rounded-sm"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <ModalDialog
        open={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        title={editingMember ? 'Edit Team Member' : 'Add Team Member'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveMember} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={memberForm.name}
              onChange={(e) => setMemberForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
              Role / Title *
            </label>
            <input
              type="text"
              required
              value={memberForm.role}
              onChange={(e) => setMemberForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
              Biography *
            </label>
            <textarea
              rows={3}
              required
              value={memberForm.bio}
              onChange={(e) => setMemberForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                Photo URL
              </label>
              <input
                type="text"
                value={memberForm.image}
                onChange={(e) => setMemberForm((p) => ({ ...p, image: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-white border border-espresso/20 rounded-sm"
              />
            </div>
            <div>
              <span className="block text-xs uppercase tracking-[0.15em] text-coffee font-medium mb-1">
                Or Upload Portrait
              </span>
              <label className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-dashed border-espresso/35 rounded-sm cursor-pointer text-xs">
                <Upload className="w-4 h-4 text-coffee shrink-0" aria-hidden="true" />
                <span className="truncate">{memberFile ? memberFile.name : 'Choose photo…'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={(e) => setMemberFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>
          <div className="pt-3 border-t border-gold/25 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setTeamModalOpen(false)}
              className="px-5 py-2.5 border border-espresso/30 text-xs uppercase tracking-[0.15em] rounded-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingMember}
              className="px-6 py-2.5 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-coffee disabled:opacity-60"
            >
              {savingMember ? 'Saving…' : 'Save Team Member'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
