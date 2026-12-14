import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Compass, Eye } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import SectionHeading from '../components/SectionHeading';

export default function AboutPage() {
  const { settings, content } = useSettings();
  const [team, setTeam] = useState([]);
  const [loadingTeam, setLoadingTeam] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/team')
      .then((res) => {
        if (active) setTeam(res.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingTeam(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* 1. Our Story Hero */}
      <section className="relative py-24 sm:py-32 bg-espresso text-cream overflow-hidden">
        <img
          src={resolveMediaUrl(content.aboutHeroImage)}
          alt={`${settings.cafeName} cafe salon interior`}
          ref={(el) => {
            if (el) el.setAttribute('fetchpriority', 'high');
          }}
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <span className="text-xs uppercase tracking-[0.3em] text-gold font-medium block">
            Our Story
          </span>
          <h1 className="lf-hero-title font-serif font-semibold">
            {content.aboutHeroTitle}
          </h1>
          <p className="text-base sm:text-lg text-cream/85 max-w-2xl mx-auto leading-relaxed">
            {content.aboutHeroSubtitle}
          </p>
        </div>
      </section>

      {/* 2. The Beginning of La Fiora */}
      <section className="py-20 sm:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <SectionHeading
              align="left"
              eyebrow={`The Beginning of ${settings.cafeName}`}
              title={content.aboutBeginningTitle}
            />
            <p className="text-espresso/80 leading-relaxed max-w-prose">
              {content.aboutBeginningBody1}
            </p>
            <p className="text-espresso/80 leading-relaxed max-w-prose">
              {content.aboutBeginningBody2}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-sm overflow-hidden border border-gold/30 shadow-editorial">
              <img
                src={resolveMediaUrl(content.aboutBeginningImage)}
                alt="Sunlit Parisian-Italian courtyard cafe terrace with olive trees and bistro seating"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Philosophy, 4. Our Mission, 5. Our Vision */}
      <section className="py-20 bg-beige/45 border-y border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Guiding Principles"
            title="Philosophy, Mission & Vision"
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-7">
            <article className="bg-cream border border-gold/30 p-8 rounded-sm shadow-card space-y-4">
              <div className="w-11 h-11 rounded-full bg-espresso text-gold flex items-center justify-center">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-espresso">
                Our Philosophy
              </h3>
              <p className="text-sm text-espresso/80 leading-relaxed">
                {content.aboutPhilosophyText}
              </p>
            </article>

            <article className="bg-cream border border-gold/30 p-8 rounded-sm shadow-card space-y-4">
              <div className="w-11 h-11 rounded-full bg-espresso text-gold flex items-center justify-center">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-espresso">
                Our Mission
              </h3>
              <p className="text-sm text-espresso/80 leading-relaxed">
                {content.aboutMissionText}
              </p>
            </article>

            <article className="bg-cream border border-gold/30 p-8 rounded-sm shadow-card space-y-4">
              <div className="w-11 h-11 rounded-full bg-espresso text-gold flex items-center justify-center">
                <Eye className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-espresso">
                Our Vision
              </h3>
              <p className="text-sm text-espresso/80 leading-relaxed">
                {content.aboutVisionText}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 6. Coffee Craftsmanship & 7. Fresh Ingredients */}
      <section className="py-20 sm:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="aspect-[4/3] rounded-sm overflow-hidden border border-gold/30 shadow-editorial">
                <img
                  src={resolveMediaUrl(content.aboutCraftImage)}
                  alt="Freshly roasted specialty coffee beans"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <SectionHeading
                align="left"
                eyebrow="Coffee Craftsmanship"
                title={content.aboutCraftTitle}
              />
              <p className="text-espresso/80 leading-relaxed max-w-prose">
                {content.aboutCraftText}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <SectionHeading
                align="left"
                eyebrow="Fresh Ingredients"
                title={content.aboutIngredientsTitle}
              />
              <p className="text-espresso/80 leading-relaxed max-w-prose">
                {content.aboutIngredientsText}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-sm overflow-hidden border border-gold/30 shadow-editorial">
                <img
                  src={resolveMediaUrl(content.aboutIngredientsImage)}
                  alt="Neapolitan burrata pizza and black truffle pasta plated fresh"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Our Ambience */}
      <section className="py-20 bg-espresso text-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <SectionHeading
              align="left"
              dark
              eyebrow="Our Ambience"
              title={content.aboutAmbienceTitle}
            />
            <p className="text-cream/80 leading-relaxed max-w-prose">
              {content.aboutAmbienceText}
            </p>
            <div className="pt-3 flex flex-wrap gap-4">
              <Link
                to="/reservations"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-gold text-espresso text-xs uppercase tracking-[0.2em] font-semibold rounded-sm hover:bg-cream transition-colors"
              >
                <span>Reserve Your Table</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-gold/60 text-cream text-xs uppercase tracking-[0.2em] rounded-sm hover:bg-gold hover:text-espresso transition-colors"
              >
                <span>View Salon Gallery</span>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-sm overflow-hidden border border-gold/35">
              <img
                src={resolveMediaUrl(content.aboutAmbienceImage)}
                alt="Warm walnut espresso bar and velvet seating"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Our Team (Dynamic from MongoDB) */}
      <section className="py-20 sm:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Team"
            title={`The Artisans Behind ${settings.cafeName}`}
            subtitle="Roasters, pastry chefs, and gracious hosts united by craft."
          />

          {loadingTeam ? (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 bg-white/70 border border-gold/25 rounded-sm animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {team.map((member) => (
                <article
                  key={member._id}
                  className="bg-white border border-gold/25 rounded-sm overflow-hidden shadow-card"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-beige/50">
                    <img
                      src={resolveMediaUrl(member.image)}
                      alt={`${member.name} — ${member.role}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-2">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-coffee font-medium">
                      {member.role}
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-espresso">
                      {member.name}
                    </h3>
                    <p className="text-sm text-espresso/75 leading-relaxed">{member.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
