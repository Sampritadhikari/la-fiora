import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, Twitter, Lock } from 'lucide-react';
import LaFioraLogo from './LaFioraLogo';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-espresso text-cream border-t border-gold/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-gold/20">
          <div className="space-y-4">
            <LaFioraLogo
              variant="light"
              customLogoUrl={settings.logoUrl}
              cafeName={settings.cafeName}
              showTagline
            />
            <p className="text-sm text-cream/80 leading-relaxed max-w-xs">
              {settings.tagline || 'Where Every Moment Blooms.'}{' '}
              {settings.footerDescription ||
                'An intimate European coffee house celebrating botanical infusions, patisserie craft, and unhurried hospitality.'}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings.instagramUrl || '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="La Fiora on Instagram"
                className="w-10 h-10 rounded-full border border-gold/40 flex items-center justify-center text-gold hover:bg-gold hover:text-espresso transition-colors"
              >
                <Instagram className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={settings.facebookUrl || '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="La Fiora on Facebook"
                className="w-10 h-10 rounded-full border border-gold/40 flex items-center justify-center text-gold hover:bg-gold hover:text-espresso transition-colors"
              >
                <Facebook className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={settings.twitterUrl || '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="La Fiora on X"
                className="w-10 h-10 rounded-full border border-gold/40 flex items-center justify-center text-gold hover:bg-gold hover:text-espresso transition-colors"
              >
                <Twitter className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-xl text-gold mb-4 tracking-wide">Explore Maison</h2>
            <ul className="space-y-2.5 text-sm text-cream/80">
              <li>
                <Link to="/about" className="hover:text-gold transition-colors">
                  Our Heritage & Story
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-gold transition-colors">
                  Artisanal Menu
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-gold transition-colors">
                  Visual Gallery
                </Link>
              </li>
              <li>
                <Link to="/reservations" className="hover:text-gold transition-colors">
                  Table Reservations
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-gold transition-colors">
                  Guest Chronicles
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-gold transition-colors">
                  Concierge & Location
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-xl text-gold mb-4 tracking-wide">Visit Us</h2>
            <ul className="space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold mt-1 shrink-0" aria-hidden="true" />
                <span>
                  {settings.addressLine1}
                  <br />
                  {settings.addressLine2}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                <span>{settings.email}</span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-xl text-gold mb-4 tracking-wide">Salon Hours</h2>
            <ul className="space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-gold mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p>{settings.weekdayHours}</p>
                  <p className="mt-1">{settings.weekendHours}</p>
                </div>
              </li>
            </ul>
            <div className="mt-6">
              <Link
                to="/reservations"
                className="inline-block px-5 py-2.5 border border-gold text-gold text-xs uppercase tracking-[0.18em] hover:bg-gold hover:text-espresso transition-colors"
              >
                Reserve Your Table
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream/65">
          <p>
            © {new Date().getFullYear()} {settings.cafeName}. All rights reserved. Crafted with
            European hospitality.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/account" className="hover:text-gold transition-colors">
              Guest Portal
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 hover:text-gold transition-colors"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Salon</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
