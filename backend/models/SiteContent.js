const mongoose = require('mongoose');

const pillarSchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'Coffee', trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const statSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'default',
    },
    // Home Hero
    heroHeading: {
      type: String,
      default: 'Where Every Moment Blooms.',
      trim: true,
    },
    heroDescription: {
      type: String,
      default:
        'Discover the art of exceptional coffee, handcrafted delicacies, and unforgettable moments in an atmosphere designed for you.',
      trim: true,
    },
    heroImage: {
      type: String,
      default: '/images/hero-cafe.jpg',
      trim: true,
    },
    heroStats: {
      type: [statSchema],
      default: [
        { value: '100%', label: 'Single-Origin Arabica' },
        { value: '48h', label: 'Sourdough Ferment' },
        { value: 'Daily', label: 'French Patisserie' },
      ],
    },

    // Home Brand Introduction
    introEyebrow: { type: String, default: 'Maison La Fiora', trim: true },
    introTitle: {
      type: String,
      default: 'European Salon Culture, Crafted for Quiet Luxury',
      trim: true,
    },
    introParagraph1: {
      type: String,
      default:
        'Born from an enduring reverence for Milanese espresso bars and Parisian patisserie salons, La Fiora transforms everyday coffee rituals into unhurried moments of botanical beauty.',
      trim: true,
    },
    introParagraph2: {
      type: String,
      default:
        'Every morning begins before dawn: slow-fermented sourdough loaves emerge blistered from stone hearths, cultured French butter laminates crisp croissants, and our baristas calibrate high-altitude roasts to reveal floral jasmine, cocoa, and velvet honey notes.',
      trim: true,
    },
    introQuote: {
      type: String,
      default: '“Coffee is an invitation to linger.”',
      trim: true,
    },
    introImage: {
      type: String,
      default: '/images/hot-coffee-barista.jpg',
      trim: true,
    },

    // Home Philosophy & Pillars
    philosophyEyebrow: { type: String, default: 'Our Philosophy', trim: true },
    philosophyTitle: {
      type: String,
      default: 'Slow Craft in an Accelerated World',
      trim: true,
    },
    philosophyBody: {
      type: String,
      default:
        'At La Fiora, hospitality is measured not by table turnover, but by how deeply you unwind. We pair small-lot micro-roasted beans with European culinary discipline — cultured butter, heirloom produce, and hand-pressed botanicals free from synthetic syrups.',
      trim: true,
    },
    philosophyQuote: {
      type: String,
      default: '“Where Every Moment Blooms — in aroma, conversation, and craft.”',
      trim: true,
    },
    philosophyImage1: {
      type: String,
      default: '/images/coffee-beans-craft.jpg',
      trim: true,
    },
    philosophyImage2: {
      type: String,
      default: '/images/patisserie-desserts.jpg',
      trim: true,
    },
    pillars: {
      type: [pillarSchema],
      default: [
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
    },

    // Newsletter Copy
    newsletterHeading: {
      type: String,
      default: 'Receive Private Tasting Invitations',
      trim: true,
    },
    newsletterDescription: {
      type: String,
      default:
        'Be the first to savor limited-harvest coffee releases, seasonal patisserie collections, and candlelit evening salons.',
      trim: true,
    },

    // About Page Sections
    aboutHeroTitle: {
      type: String,
      default: 'A Botanical Sanctuary Born of European Tradition',
      trim: true,
    },
    aboutHeroSubtitle: {
      type: String,
      default:
        'La Fiora was founded on a simple conviction: coffee and patisserie deserve the same reverence, architecture, and unhurried grace as fine European dining.',
      trim: true,
    },
    aboutHeroImage: {
      type: String,
      default: '/images/interior-salon.jpg',
      trim: true,
    },
    aboutBeginningTitle: {
      type: String,
      default: 'From Sunlit Milanese Courtyards to Your Table',
      trim: true,
    },
    aboutBeginningBody1: {
      type: String,
      default:
        'The idea for La Fiora bloomed during an autumn morning in Milan’s Brera district, where porcelain cups clinked softly beneath olive branches and warm Venetian plaster held the morning light.',
      trim: true,
    },
    aboutBeginningBody2: {
      type: String,
      default:
        'We spent two years sourcing heirloom Arabica estates, perfecting 48-hour sourdough hydration, and partnering with ceramicists and florists so every surface—from marble tabletop to brass spoon—feels timeless and welcoming.',
      trim: true,
    },
    aboutBeginningImage: {
      type: String,
      default: '/images/courtyard-terrace.jpg',
      trim: true,
    },
    aboutPhilosophyText: {
      type: String,
      default:
        'Beauty lives in restraint and integrity. We reject artificial syrups, rushed extractions, and overcrowded spaces in favor of warm hospitality and honest botanical ingredients.',
      trim: true,
    },
    aboutMissionText: {
      type: String,
      default:
        'To elevate daily coffee, patisserie, and bistro dining into restorative moments where every guest feels genuinely cared for—whether lingering over afternoon tea or taking home a morning cortado.',
      trim: true,
    },
    aboutVisionText: {
      type: String,
      default:
        'To stand as a benchmark among international boutique coffee houses—celebrated for direct-trade roasting, artisanal pastry mastery, and calm architectural elegance.',
      trim: true,
    },
    aboutCraftTitle: {
      type: String,
      default: 'Precision Extraction & Floral Harmony',
      trim: true,
    },
    aboutCraftText: {
      type: String,
      default:
        'Our roastery selects washed Ethiopian Yirgacheffe and shade-grown Chikmagalur micro-lots, roasted gently to preserve natural jasmine, bergamot, and dark cocoa sweetness. Every shot is dialed in twice daily for water mineral balance, temperature stability, and velvety crema.',
      trim: true,
    },
    aboutCraftImage: {
      type: String,
      default: '/images/coffee-beans-craft.jpg',
      trim: true,
    },
    aboutIngredientsTitle: {
      type: String,
      default: 'Cultured Butter, Valrhona & Seasonal Harvests',
      trim: true,
    },
    aboutIngredientsText: {
      type: String,
      default:
        'Our culinary atelier works exclusively with French cultured butter, single-origin Valrhona chocolate, organic damask rosewater, Pugliese burrata, and San Marzano tomatoes—ensuring every tart, croissant, pasta, and sourdough pie tastes vibrant and unmistakably pure.',
      trim: true,
    },
    aboutIngredientsImage: {
      type: String,
      default: '/images/savory-pizza-pasta.jpg',
      trim: true,
    },
    aboutAmbienceTitle: {
      type: String,
      default: 'Designed for Unhurried Conversation',
      trim: true,
    },
    aboutAmbienceText: {
      type: String,
      default:
        'Soft acoustic linen drapes, warm walnut millwork, arched mirrors, and natural morning sunbeams create a serene rhythm from espresso at 8 AM to candlelit dessert service at midnight.',
      trim: true,
    },
    aboutAmbienceImage: {
      type: String,
      default: '/images/hero-cafe.jpg',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteContent', siteContentSchema);
