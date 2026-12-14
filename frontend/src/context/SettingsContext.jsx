import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const DEFAULT_SETTINGS = {
  cafeName: 'LA FIORA',
  tagline: 'Where Every Moment Blooms.',
  logoUrl: '/images/la-fiora-logo.png',
  phone: '+91 98000 00000 (Placeholder)',
  whatsappNumber: '919800000000',
  email: 'concierge@lafiora-cafe.example',
  addressLine1: '14 Rue Royale Heritage Lane (Placeholder Address)',
  addressLine2: 'Bandra West, Mumbai 400050, India',
  weekdayHours: 'Mon – Fri: 8:00 AM – 11:00 PM',
  weekendHours: 'Sat – Sun: 8:30 AM – 12:00 AM',
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=72.820%2C19.050%2C72.845%2C19.070&layer=mapnik',
  instagramUrl: 'https://instagram.com/lafiora.cafe',
  facebookUrl: 'https://facebook.com/lafiora.cafe',
  twitterUrl: 'https://x.com/lafioracafe',
  pinterestUrl: 'https://pinterest.com/lafioracafe',
  instagramHandle: '@lafiora.cafe',
  footerDescription:
    'An intimate European coffee house celebrating botanical infusions, patisserie craft, and unhurried hospitality.',
  reservationSlots: [
    '08:30',
    '09:30',
    '11:00',
    '12:30',
    '14:00',
    '16:00',
    '17:30',
    '19:00',
    '20:00',
    '21:00',
    '22:00',
  ],
  seatingOptions: ['No Preference', 'Indoor Salon', 'Garden Courtyard', 'Espresso Bar'],
  maxBookingsPerSlot: 8,
  taxPercentage: 5,
  deliverySupported: true,
  deliveryFee: 60,
  freeDeliveryThreshold: 1200,
};

const DEFAULT_CONTENT = {
  heroHeading: 'Where Every Moment Blooms.',
  heroDescription:
    'Discover the art of exceptional coffee, handcrafted delicacies, and unforgettable moments in an atmosphere designed for you.',
  heroImage: '/images/hero-cafe.jpg',
  heroStats: [
    { value: '100%', label: 'Single-Origin Arabica' },
    { value: '48h', label: 'Sourdough Ferment' },
    { value: 'Daily', label: 'French Patisserie' },
  ],
  introEyebrow: 'Maison La Fiora',
  introTitle: 'European Salon Culture, Crafted for Quiet Luxury',
  introParagraph1:
    'Born from an enduring reverence for Milanese espresso bars and Parisian patisserie salons, La Fiora transforms everyday coffee rituals into unhurried moments of botanical beauty.',
  introParagraph2:
    'Every morning begins before dawn: slow-fermented sourdough loaves emerge blistered from stone hearths, cultured French butter laminates crisp croissants, and our baristas calibrate high-altitude roasts to reveal floral jasmine, cocoa, and velvet honey notes.',
  introQuote: '“Coffee is an invitation to linger.”',
  introImage: '/images/hot-coffee-barista.jpg',
  philosophyEyebrow: 'Our Philosophy',
  philosophyTitle: 'Slow Craft in an Accelerated World',
  philosophyBody:
    'At La Fiora, hospitality is measured not by table turnover, but by how deeply you unwind. We pair small-lot micro-roasted beans with European culinary discipline — cultured butter, heirloom produce, and hand-pressed botanicals free from synthetic syrups.',
  philosophyQuote: '“Where Every Moment Blooms — in aroma, conversation, and craft.”',
  philosophyImage1: '/images/coffee-beans-craft.jpg',
  philosophyImage2: '/images/patisserie-desserts.jpg',
  pillars: [
    {
      icon: 'Coffee',
      title: 'Micro-Lot Roasting',
      description:
        'Ethically sourced high-altitude beans roasted in small batches weekly for peak crema and floral clarity.',
    },
    {
      icon: 'Sparkles',
      title: 'Botanical Patisserie',
      description:
        'Hand-laminated pastries, Valrhona ganaches, and rose-cardamom infusions sculpted fresh every dawn.',
    },
    {
      icon: 'Award',
      title: 'European Ambience',
      description:
        'Venetian plaster, warm walnut, champagne brass, and acoustic serenity designed for genuine connection.',
    },
    {
      icon: 'HeartHandshake',
      title: 'Gracious Hospitality',
      description:
        'Attentive tableside care, curated dietary choices, and seamless table booking or salon pickup.',
    },
  ],
  newsletterHeading: 'Receive Private Tasting Invitations',
  newsletterDescription:
    'Be the first to savor limited-harvest coffee releases, seasonal patisserie collections, and candlelit evening salons.',
  aboutHeroTitle: 'A Botanical Sanctuary Born of European Tradition',
  aboutHeroSubtitle:
    'La Fiora was founded on a simple conviction: coffee and patisserie deserve the same reverence, architecture, and unhurried grace as fine European dining.',
  aboutHeroImage: '/images/interior-salon.jpg',
  aboutBeginningTitle: 'From Sunlit Milanese Courtyards to Your Table',
  aboutBeginningBody1:
    'The idea for La Fiora bloomed during an autumn morning in Milan’s Brera district, where porcelain cups clinked softly beneath olive branches and warm Venetian plaster held the morning light.',
  aboutBeginningBody2:
    'We spent two years sourcing heirloom Arabica estates, perfecting 48-hour sourdough hydration, and partnering with ceramicists and florists so every surface—from marble tabletop to brass spoon—feels timeless and welcoming.',
  aboutBeginningImage: '/images/courtyard-terrace.jpg',
  aboutPhilosophyText:
    'Beauty lives in restraint and integrity. We reject artificial syrups, rushed extractions, and overcrowded spaces in favor of warm hospitality and honest botanical ingredients.',
  aboutMissionText:
    'To elevate daily coffee, patisserie, and bistro dining into restorative moments where every guest feels genuinely cared for—whether lingering over afternoon tea or taking home a morning cortado.',
  aboutVisionText:
    'To stand as a benchmark among international boutique coffee houses—celebrated for direct-trade roasting, artisanal pastry mastery, and calm architectural elegance.',
  aboutCraftTitle: 'Precision Extraction & Floral Harmony',
  aboutCraftText:
    'Our roastery selects washed Ethiopian Yirgacheffe and shade-grown Chikmagalur micro-lots, roasted gently to preserve natural jasmine, bergamot, and dark cocoa sweetness. Every shot is dialed in twice daily for water mineral balance, temperature stability, and velvety crema.',
  aboutCraftImage: '/images/coffee-beans-craft.jpg',
  aboutIngredientsTitle: 'Cultured Butter, Valrhona & Seasonal Harvests',
  aboutIngredientsText:
    'Our culinary atelier works exclusively with French cultured butter, single-origin Valrhona chocolate, organic damask rosewater, Pugliese burrata, and San Marzano tomatoes—ensuring every tart, croissant, pasta, and sourdough pie tastes vibrant and unmistakably pure.',
  aboutIngredientsImage: '/images/savory-pizza-pasta.jpg',
  aboutAmbienceTitle: 'Designed for Unhurried Conversation',
  aboutAmbienceText:
    'Soft acoustic linen drapes, warm walnut millwork, arched mirrors, and natural morning sunbeams create a serene rhythm from espresso at 8 AM to candlelit dessert service at midnight.',
  aboutAmbienceImage: '/images/hero-cafe.jpg',
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [loaded, setLoaded] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const [settingsRes, contentRes] = await Promise.all([
        api.get('/settings'),
        api.get('/content'),
      ]);
      if (settingsRes.data) {
        setSettings((prev) => ({ ...prev, ...settingsRes.data }));
      }
      if (contentRes.data) {
        setContent((prev) => ({ ...prev, ...contentRes.data }));
      }
    } catch {
      // Keep graceful defaults if API is unreachable during startup
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        setSettings,
        content,
        setContent,
        refreshSettings,
        loaded,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
