require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const GalleryImage = require('../models/GalleryImage');
const Review = require('../models/Review');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');
const SiteSettings = require('../models/SiteSettings');
const SiteContent = require('../models/SiteContent');
const TeamMember = require('../models/TeamMember');
const { slugify } = require('../middleware/validateMiddleware');

const CATEGORIES_SEED = [
  {
    name: 'Signature Coffee',
    description: 'House botanical infusions, floral lattes, and gold-leaf espresso creations.',
    image: '/images/signature-coffee.jpg',
    displayOrder: 1,
  },
  {
    name: 'Hot Coffee',
    description: 'Single-origin Italian espresso, velvety flat whites, and hand-poured classics.',
    image: '/images/hot-coffee-barista.jpg',
    displayOrder: 2,
  },
  {
    name: 'Cold Coffee',
    description: 'Slow-steeped cold brews, botanical espresso tonics, and cascading iced lattes.',
    image: '/images/cold-coffee.jpg',
    displayOrder: 3,
  },
  {
    name: 'Tea Collection',
    description: 'First-flush Darjeeling, Parisian rose Earl Grey, and ceremonial Uji matcha.',
    image: '/images/tea-collection.jpg',
    displayOrder: 4,
  },
  {
    name: 'Signature Beverages',
    description: 'Sparkling botanical spritzes, velvet hot chocolate, and crafted mocktails.',
    image: '/images/signature-beverages.jpg',
    displayOrder: 5,
  },
  {
    name: 'Fresh Juices',
    description: 'Cold-pressed heirloom orchard fruits, pomegranate citrus, and botanical elixirs.',
    image: '/images/fresh-juices.jpg',
    displayOrder: 6,
  },
  {
    name: 'Burgers',
    description: 'Toasted French brioche buns layered with aged cheeses and truffled patties.',
    image: '/images/gourmet-burger.jpg',
    displayOrder: 7,
  },
  {
    name: 'Sandwiches',
    description: 'Artisanal sourdough paninis, burrata tartines, and warm croissant club melts.',
    image: '/images/artisanal-sandwiches.jpg',
    displayOrder: 8,
  },
  {
    name: 'Pizza',
    description: '48-hour fermented Neapolitan sourdough pies with San Marzano tomatoes and burrata.',
    image: '/images/savory-pizza-pasta.jpg',
    displayOrder: 9,
  },
  {
    name: 'Pasta',
    description: 'Handmade egg tagliatelle, black truffle cream, and slow-simmered herb ragu.',
    image: '/images/truffle-pasta.jpg',
    displayOrder: 10,
  },
  {
    name: 'Desserts',
    description: 'Parisian patisserie tarts, mascarpone tiramisu, and pistachio mille-feuille.',
    image: '/images/patisserie-desserts.jpg',
    displayOrder: 11,
  },
  {
    name: 'Waffles & Pancakes',
    description: 'Caramelized Liege waffles and cloud-soft ricotta pancakes with orchard figs.',
    image: '/images/waffles-pancakes.jpg',
    displayOrder: 12,
  },
];

const PRODUCTS_SEED = [
  // 1. Signature Coffee
  {
    category: 'Signature Coffee',
    name: 'La Fiora Rose & Cardamom Latte',
    description: 'Double ristretto pulled over velvety microfoam infused with Damascus rosewater, crushed green cardamom, and edible rose petals.',
    tastingNotes: 'Floral Damascus rose, warm green cardamom, silky dark chocolate',
    price: 380,
    image: '/images/signature-coffee.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '8–10 mins',
  },
  {
    category: 'Signature Coffee',
    name: 'Champagne Gold Hazelnut Mocha',
    description: 'Piedmont roasted hazelnut praline folded into 70% Valrhona dark ganache and double espresso, finished with gold dust.',
    tastingNotes: 'Roasted Piedmont hazelnut, dark cocoa, caramelized sugar',
    price: 420,
    image: '/images/hot-coffee-barista.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: false,
    preparationTime: '8–10 mins',
  },
  {
    category: 'Signature Coffee',
    name: 'Saffron & Pistachio Velvet Cortado',
    description: 'Spanish saffron threads steeped in warm almond-oat milk over twin ristretto shots and crushed Bronte pistachio.',
    tastingNotes: 'Aromatic saffron, toasted pistachio, nutty espresso crema',
    price: 395,
    image: '/images/croissant-pastry.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: true,
    preparationTime: '7–9 mins',
  },

  // 2. Hot Coffee
  {
    category: 'Hot Coffee',
    name: 'Milanese Double Espresso',
    description: 'Our signature Ethiopian & Chikmagalur single-estate blend extracted at 9 bars with thick tiger-striped crema.',
    tastingNotes: 'Toasted almond, bergamot peel, cocoa nibs',
    price: 240,
    image: '/images/coffee-beans-craft.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '5 mins',
  },
  {
    category: 'Hot Coffee',
    name: 'Artisanal Viennese Cappuccino',
    description: 'Balanced single-origin espresso crowned with glossy steamed milk foam and shaved Madagascar cocoa.',
    tastingNotes: 'Velvety sweet cream, roasted caramel, cacao finish',
    price: 295,
    image: '/images/signature-coffee.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '6–8 mins',
  },
  {
    category: 'Hot Coffee',
    name: 'Parisian Café Crème',
    description: 'Silky micro-textured milk poured generously into bright medium-roast espresso, served in heirloom porcelain.',
    tastingNotes: 'Butterscotch, toasted brioche, mild stone fruit',
    price: 310,
    image: '/images/hot-coffee-barista.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '6–8 mins',
  },

  // 3. Cold Coffee
  {
    category: 'Cold Coffee',
    name: 'Rosemary & Blood Orange Espresso Tonic',
    description: 'Chilled Ethiopian espresso layered over botanical tonic water, fresh rosemary sprig, and dehydrated blood orange.',
    tastingNotes: 'Bright citrus zest, herbal rosemary, crisp effervescence',
    price: 345,
    image: '/images/cold-coffee.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '5–7 mins',
  },
  {
    category: 'Cold Coffee',
    name: 'Iced Madagascar Vanilla Bean Latte',
    description: 'House-made Madagascar bourbon vanilla syrup chilled with organic milk and cascading double espresso over crystal ice.',
    tastingNotes: 'Creamy vanilla pod, roasted caramel, smooth espresso',
    price: 350,
    image: '/images/cold-coffee.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: true,
    preparationTime: '5–7 mins',
  },
  {
    category: 'Cold Coffee',
    name: '18-Hour Reserve Cold Brew',
    description: 'Coarsely ground high-altitude Arabica steeped slowly for 18 hours, served over a hand-carved crystal ice sphere.',
    tastingNotes: 'Molasses, dried fig, ultra-clean dark cacao',
    price: 320,
    image: '/images/coffee-beans-craft.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '4 mins',
  },

  // 4. Tea Collection
  {
    category: 'Tea Collection',
    name: 'Parisian Rose & Bergamot Earl Grey',
    description: 'Whole-leaf Ceylon black tea scented with Calabrian bergamot oil and dried French rosebuds, steeped tableside in glass.',
    tastingNotes: 'Calabrian bergamot, delicate rose blossom, amber honey',
    price: 290,
    image: '/images/tea-collection.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: false,
    preparationTime: '6 mins',
  },
  {
    category: 'Tea Collection',
    name: 'First-Flush Darjeeling Reserve Pot',
    description: 'Spring-harvested single-garden muscatel Darjeeling leaves brewed in spring water and paired with butter shortbread.',
    tastingNotes: 'Spring muscatel grape, meadow flowers, crisp finish',
    price: 310,
    image: '/images/tea-collection.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '6 mins',
  },
  {
    category: 'Tea Collection',
    name: 'Ceremonial Uji Matcha Whisked Latte',
    description: 'Stone-ground first-harvest Japanese Uji matcha hand-whisked with bamboo chasen over warm steamed oat or dairy milk.',
    tastingNotes: 'Sweet umami, toasted nori, creamy green velvet',
    price: 390,
    image: '/images/tea-collection.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: true,
    preparationTime: '7 mins',
  },

  // 5. Signature Beverages
  {
    category: 'Signature Beverages',
    name: 'Provence Lavender Sparkling Spritz',
    description: 'Culinary lavender infusion shaken with Sicilian lemon juice, wildflower honey, and sparkling mineral water.',
    tastingNotes: 'Floral lavender mist, bright Meyer lemon, crisp fizz',
    price: 330,
    image: '/images/signature-beverages.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '5 mins',
  },
  {
    category: 'Signature Beverages',
    name: 'Blood Orange & Rosemary Botanica',
    description: 'Pressed blood orange reduction with charred rosemary sprig, elderflower cordial, and tonic.',
    tastingNotes: 'Tangy blood orange, sweet elderflower, piney herb',
    price: 340,
    image: '/images/signature-beverages.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '5 mins',
  },
  {
    category: 'Signature Beverages',
    name: 'Angelina-Style Velvet Hot Chocolat',
    description: 'Rich melted 68% single-origin dark chocolate whisked to a glossy silk consistency with lightly salted chantilly cream.',
    tastingNotes: 'Deep bittersweet cacao, French cream, fleur de sel',
    price: 395,
    image: '/images/patisserie-desserts.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: true,
    preparationTime: '8 mins',
  },

  // 6. Fresh Juices
  {
    category: 'Fresh Juices',
    name: 'Ruby Pomegranate & Yuzu Press',
    description: 'Cold-pressed ruby pomegranate arils bright with aromatic yuzu citrus and a touch of pink Himalayan salt.',
    tastingNotes: 'Tart jewel pomegranate, fragrant yuzu, crisp finish',
    price: 290,
    image: '/images/fresh-juices.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '5 mins',
  },
  {
    category: 'Fresh Juices',
    name: 'Valencia Orange & Young Ginger Elixir',
    description: 'Sun-ripened Valencia oranges pressed to order with warming young ginger root and turmeric blossom.',
    tastingNotes: 'Sweet sun-kissed citrus, gentle ginger warmth',
    price: 270,
    image: '/images/fresh-juices.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '5 mins',
  },
  {
    category: 'Fresh Juices',
    name: 'Emerald Orchard Green Detox',
    description: 'Granny Smith apple, English cucumber, celery heart, fresh garden mint, and cold-pressed lime.',
    tastingNotes: 'Crisp green apple, cool garden mint, clean lime',
    price: 280,
    image: '/images/fresh-juices.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '5 mins',
  },

  // 7. Burgers
  {
    category: 'Burgers',
    name: 'Truffle Mushroom & Aged Gruyère Brioche Burger',
    description: 'Char-seared portobello & wild mushroom patty, melted Swiss Gruyère, caramelized shallots, truffle aioli, and rosemary frites.',
    tastingNotes: 'Earthy black truffle, nutty Gruyère, buttery brioche',
    price: 540,
    image: '/images/gourmet-burger.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '18 mins',
  },
  {
    category: 'Burgers',
    name: 'Herbed Farmhouse Chicken & Brie Burger',
    description: 'Pan-roasted herb-marinated chicken breast, melted French Brie, fig onion marmalade, and baby arugula on toasted brioche.',
    tastingNotes: 'Savory rosemary chicken, creamy Brie, sweet fig jam',
    price: 590,
    image: '/images/gourmet-burger.jpg',
    dietaryType: 'Non-Veg',
    isFeatured: false,
    isBestSeller: true,
    preparationTime: '20 mins',
  },
  {
    category: 'Burgers',
    name: 'Smoked Lamb & Harissa Emmental Burger',
    description: 'Juicy minced lamb patty spiced with Mediterranean herbs, aged Emmental cheese, pickled fennel, and crispy herb fries.',
    tastingNotes: 'Charred spiced lamb, smoky harissa, sweet fennel',
    price: 650,
    image: '/images/gourmet-burger.jpg',
    dietaryType: 'Non-Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '20 mins',
  },

  // 8. Sandwiches
  {
    category: 'Sandwiches',
    name: 'Heirloom Burrata & Basil Pesto Sourdough Panini',
    description: 'Creamy Pugliese burrata, roasted heirloom tomatoes, and Genovese pine-nut pesto pressed crisp on artisanal sourdough.',
    tastingNotes: 'Milky burrata, sweet roasted tomato, fragrant basil',
    price: 460,
    image: '/images/artisanal-sandwiches.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '12 mins',
  },
  {
    category: 'Sandwiches',
    name: 'Smoked Chicken & Avocado Croissant Club',
    description: 'Flaky French butter croissant filled with herb-poached smoked chicken, Hass avocado, micro-cress, and Dijon mustard cream.',
    tastingNotes: 'Buttery pastry layers, smoky chicken, velvety avocado',
    price: 510,
    image: '/images/artisanal-sandwiches.jpg',
    dietaryType: 'Non-Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '12 mins',
  },
  {
    category: 'Sandwiches',
    name: 'Caramelized Leek & Comté Cheese Melt',
    description: 'Slow-braised buttered leeks, 18-month aged Comté cheese, and wholegrain mustard toasted golden on country pain de campagne.',
    tastingNotes: 'Sweet braised leek, savory aged Comté, crisp crust',
    price: 440,
    image: '/images/artisanal-sandwiches.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '12 mins',
  },

  // 9. Pizza
  {
    category: 'Pizza',
    name: 'Burrata & San Marzano Margherita Classica',
    description: 'Blistered 48-hour fermented sourdough crust topped with crushed San Marzano DOP tomatoes, fresh whole burrata, basil, and olive oil.',
    tastingNotes: 'Charred sourdough, bright sweet tomato, rich cream burrata',
    price: 680,
    image: '/images/savory-pizza-pasta.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '18 mins',
  },
  {
    category: 'Pizza',
    name: 'Wild Mushroom & White Truffle Bianca',
    description: 'Fior di latte mozzarella, roasted chanterelle and porcini mushrooms, thyme, and aromatic Umbrian truffle oil.',
    tastingNotes: 'Woodsy wild mushrooms, melted mozzarella, heady truffle',
    price: 740,
    image: '/images/savory-pizza-pasta.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '18 mins',
  },
  {
    category: 'Pizza',
    name: 'Smoked Pepperoni & Hot Acacia Honey Pie',
    description: 'Artisanal cured pepperoni cups crisped in stone oven over San Marzano tomato, mozzarella, and chili-infused acacia honey.',
    tastingNotes: 'Savory smoky char, floral sweet chili honey',
    price: 780,
    image: '/images/savory-pizza-pasta.jpg',
    dietaryType: 'Non-Veg',
    isFeatured: false,
    isBestSeller: true,
    preparationTime: '18 mins',
  },

  // 10. Pasta
  {
    category: 'Pasta',
    name: 'Black Truffle & Parmigiano Tagliatelle',
    description: 'Silky hand-cut egg tagliatelle tossed in cultured butter emulsion, freshly shaved Périgord black truffle, and 24-month Parmigiano.',
    tastingNotes: 'Silky egg pasta, opulent black truffle, aged Parmigiano',
    price: 760,
    image: '/images/truffle-pasta.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '16 mins',
  },
  {
    category: 'Pasta',
    name: 'Slow-Simmered Tuscan Herb Arrabbiata Penne',
    description: 'Artisanal bronze-die penne glazed in roasted garlic, Calabrian chili, vine-ripened tomato sauce, and sweet basil.',
    tastingNotes: 'Vibrant roasted tomato, gentle chili warmth, garlic herb',
    price: 580,
    image: '/images/savory-pizza-pasta.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '15 mins',
  },
  {
    category: 'Pasta',
    name: 'Roasted Chicken & Saffron Cream Fettuccine',
    description: 'Tender herb-roasted chicken ribbons folded into delicate saffron-infused mascarpone cream and toasted pine nuts.',
    tastingNotes: 'Golden saffron cream, tender roasted chicken, nutty crunch',
    price: 690,
    image: '/images/truffle-pasta.jpg',
    dietaryType: 'Non-Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '18 mins',
  },

  // 11. Desserts
  {
    category: 'Desserts',
    name: '24K Gold Dark Chocolate Hazelnut Tart',
    description: 'Crisp cacao pâte sucrée filled with roasted hazelnut praline crunch, glossy 70% chocolate ganache, and edible gold leaf.',
    tastingNotes: 'Velvet dark cacao, toasted Piedmont hazelnut, butter pastry',
    price: 440,
    image: '/images/patisserie-desserts.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '5 mins',
  },
  {
    category: 'Desserts',
    name: 'La Fiora Signature Espresso Tiramisu',
    description: 'House-baked savoiardi soaked in fresh Milanese espresso and vanilla bean, layered with whipped mascarpone and Valrhona cocoa.',
    tastingNotes: 'Aromatic espresso, airy sweet mascarpone, bitter cocoa',
    price: 410,
    image: '/images/croissant-pastry.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '5 mins',
  },
  {
    category: 'Desserts',
    name: 'Sicilian Pistachio Mille-Feuille',
    description: 'Caramelized flaky puff pastry sheets layered with airy roasted Bronte pistachio diplomat cream and powdered sugar.',
    tastingNotes: 'Shattering caramelized pastry, creamy Sicilian pistachio',
    price: 460,
    image: '/images/patisserie-desserts.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '6 mins',
  },

  // 12. Waffles & Pancakes
  {
    category: 'Waffles & Pancakes',
    name: 'Caramelized Liège Waffle & Orchard Figs',
    description: 'Warm pearl-sugar Belgian Liège waffle topped with whipped vanilla mascarpone, fresh figs, raspberries, and warm amber maple.',
    tastingNotes: 'Crunchy pearl sugar, honeyed fig, whipped vanilla cream',
    price: 450,
    image: '/images/waffles-pancakes.jpg',
    dietaryType: 'Veg',
    isFeatured: true,
    isBestSeller: true,
    preparationTime: '12 mins',
  },
  {
    category: 'Waffles & Pancakes',
    name: 'Cloud Ricotta Pancakes & Pistachio Cream',
    description: 'Three featherlight lemon-ricotta pancakes finished with Bronte pistachio crumble, seasonal berries, and pure Canadian maple.',
    tastingNotes: 'Bright lemon zest, pillowy ricotta, sweet berry compote',
    price: 430,
    image: '/images/waffles-pancakes.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '14 mins',
  },
  {
    category: 'Waffles & Pancakes',
    name: 'Belgian Chocolate & Berry Brioche Waffle',
    description: 'Crisp golden waffle drizzled with warm Valrhona milk chocolate, macerated strawberries, and toasted hazelnuts.',
    tastingNotes: 'Warm silky chocolate, tart berries, roasted hazelnut',
    price: 440,
    image: '/images/waffles-pancakes.jpg',
    dietaryType: 'Veg',
    isFeatured: false,
    isBestSeller: false,
    preparationTime: '12 mins',
  },
];

const GALLERY_SEED = [
  {
    title: 'Golden Hour at the Espresso Salon',
    caption: 'Warm sunbeams across our fluted walnut bar and marble bistro tables.',
    category: 'Cafe Interior',
    imageUrl: '/images/hero-cafe.jpg',
    isInstagramFeatured: true,
    displayOrder: 1,
  },
  {
    title: 'The Grand Salon & Velvet Banquettes',
    caption: 'Curved Venetian plaster walls, brass sconces, and intimate marble seating.',
    category: 'Cafe Interior',
    imageUrl: '/images/interior-salon.jpg',
    isInstagramFeatured: true,
    displayOrder: 2,
  },
  {
    title: 'The Botanical Courtyard Terrace',
    caption: 'Sun-dappled olive trees, blooming garden roses, and Parisian rattan seating.',
    category: 'Cafe Interior',
    imageUrl: '/images/courtyard-terrace.jpg',
    isInstagramFeatured: true,
    displayOrder: 3,
  },
  {
    title: 'Signature Rose & Cardamom Duo',
    caption: 'Botanical espresso infusions crafted beside morning light in porcelain and crystal.',
    category: 'Coffee Collection',
    imageUrl: '/images/signature-coffee.jpg',
    isInstagramFeatured: true,
    displayOrder: 4,
  },
  {
    title: 'Microfoam Artistry',
    caption: 'Hand-poured rosettes over single-origin dark espresso extractions.',
    category: 'Coffee Collection',
    imageUrl: '/images/hot-coffee-barista.jpg',
    isInstagramFeatured: false,
    displayOrder: 5,
  },
  {
    title: 'Summer Espresso Tonics & Cold Brew',
    caption: 'Rosemary citrus aromatics meets slow-steeped high-altitude Arabica.',
    category: 'Coffee Collection',
    imageUrl: '/images/cold-coffee.jpg',
    isInstagramFeatured: false,
    displayOrder: 6,
  },
  {
    title: 'Wood-Fired Burrata & Truffle Table',
    caption: '48-hour sourdough pizza paired with handmade black truffle tagliatelle.',
    category: 'Food',
    imageUrl: '/images/savory-pizza-pasta.jpg',
    isInstagramFeatured: true,
    displayOrder: 7,
  },
  {
    title: 'Morning Sourdough Tartines',
    caption: 'Pugliese burrata, heirloom tomatoes, and crisp grilled ciabatta.',
    category: 'Food',
    imageUrl: '/images/artisanal-sandwiches.jpg',
    isInstagramFeatured: false,
    displayOrder: 8,
  },
  {
    title: 'Three-Tiered Patisserie Service',
    caption: 'Gold-leaf dark chocolate tarts, espresso tiramisu, and pistachio mille-feuille.',
    category: 'Desserts',
    imageUrl: '/images/patisserie-desserts.jpg',
    isInstagramFeatured: true,
    displayOrder: 9,
  },
  {
    title: 'Sunday Brunch Waffles & Figs',
    caption: 'Warm amber maple poured over caramelized Liège waffles and fresh berries.',
    category: 'Desserts',
    imageUrl: '/images/waffles-pancakes.jpg',
    isInstagramFeatured: false,
    displayOrder: 10,
  },
  {
    title: 'Afternoon Tea & Rosebuds',
    caption: 'Steeping loose-leaf Earl Grey beside gold-rimmed porcelain.',
    category: 'Special Moments',
    imageUrl: '/images/tea-collection.jpg',
    isInstagramFeatured: false,
    displayOrder: 11,
  },
  {
    title: 'Botanical Aperitivo Hour',
    caption: 'Lavender sparkling spritzes and blood orange tonics in golden sunlight.',
    category: 'Special Moments',
    imageUrl: '/images/signature-beverages.jpg',
    isInstagramFeatured: false,
    displayOrder: 12,
  },
];

const REVIEWS_SEED = [
  {
    customerName: 'Ananya Deshmukh',
    customerEmail: 'ananya.d@example.com',
    rating: 5,
    title: 'Like stepping into a quiet Parisian salon',
    comment: 'The Rose & Cardamom Latte is unforgettable — balanced espresso with genuine floral warmth rather than artificial syrup. Paired with the pistachio mille-feuille, it felt like an afternoon in Saint-Germain.',
    visitType: 'Coffee Tasting',
    isApproved: true,
    isFeatured: true,
  },
  {
    customerName: 'Rohan & Meera Kapoor',
    customerEmail: 'rohan.k@example.com',
    rating: 5,
    title: 'Our favorite anniversary brunch spot',
    comment: 'We reserved a courtyard table for Sunday morning. Warm marble tables, olive trees, attentive yet unhurried service, and the black truffle tagliatelle was genuinely restaurant-caliber.',
    visitType: 'Dine-In',
    isApproved: true,
    isFeatured: true,
  },
  {
    customerName: 'Camille Laurent',
    customerEmail: 'camille.l@example.com',
    rating: 5,
    title: 'Finally, authentic European patisserie craft',
    comment: 'As someone raised in Lyon, I am particular about pastry lamination and espresso crema. La Fiora nails both effortlessly. The tiramisu and gold-leaf hazelnut tart are pure velvet.',
    visitType: 'Dessert & Tea',
    isApproved: true,
    isFeatured: true,
  },
  {
    customerName: 'Vikramaditya Nair',
    customerEmail: 'vikram.n@example.com',
    rating: 5,
    title: 'Serene ambience & extraordinary cold brew',
    comment: 'The Rosemary Blood Orange Espresso Tonic is the most refreshing coffee creation in the city. The interior acoustics and lighting make it equally lovely for quiet reading or intimate conversation.',
    visitType: 'Coffee Tasting',
    isApproved: true,
    isFeatured: false,
  },
  {
    customerName: 'Sophia Fernandes',
    customerEmail: 'sophia.f@example.com',
    rating: 4,
    title: 'Exquisite waffles & sourdough burrata pizza',
    comment: 'Everything arrives plated with remarkable care. The Liege waffles with mascarpone and figs stole the show, and ordering pickup online was seamless.',
    visitType: 'Dine-In',
    isApproved: true,
    isFeatured: false,
  },
  {
    customerName: 'Kabir Malhotra',
    customerEmail: 'kabir.m@example.com',
    rating: 5,
    title: 'Pending editorial note from recent visit',
    comment: 'Loved the saffron pistachio cortado and quiet garden seating. Will definitely bring visiting guests from London here next month!',
    visitType: 'Dine-In',
    isApproved: false,
    isFeatured: false,
  },
];

const TEAM_SEED = [
  {
    name: 'Elena Vance',
    role: 'Founder & Maison Director',
    bio: 'Trained in hospitality across Milan and Paris, Elena envisioned La Fiora as a quiet sanctuary where European café rituals meet modern botanical warmth.',
    image: '/images/interior-salon.jpg',
    displayOrder: 1,
    isActive: true,
  },
  {
    name: 'Matteo Bellini',
    role: 'Head Coffee Roaster & Q-Grader',
    bio: 'With twelve years calibrating single-origin micro-lots, Matteo curates our floral espresso blends and 18-hour cold extractions.',
    image: '/images/hot-coffee-barista.jpg',
    displayOrder: 2,
    isActive: true,
  },
  {
    name: 'Camille Moreau',
    role: 'Executive Patisserie Chef',
    bio: 'Formerly of Lyon boulangeries, Camille leads our pre-dawn baking atelier crafting laminated croissants, mille-feuille, and dark chocolate tarts.',
    image: '/images/patisserie-desserts.jpg',
    displayOrder: 3,
    isActive: true,
  },
];

async function ensureSeeded(forceReset = false) {
  // Always ensure SiteSettings, SiteContent, and TeamMember defaults exist
  const [settingsCount, contentCount, teamCount] = await Promise.all([
    SiteSettings.countDocuments(),
    SiteContent.countDocuments(),
    TeamMember.countDocuments(),
  ]);
  if (settingsCount === 0) {
    await SiteSettings.create({ key: 'default' });
  }
  if (contentCount === 0) {
    await SiteContent.create({ key: 'default' });
  }
  if (teamCount === 0) {
    await TeamMember.insertMany(TEAM_SEED);
  }

  const existingUsersCount = await User.countDocuments();
  if (!forceReset && existingUsersCount > 0) {
    return { seeded: false, reason: 'Database already initialized' };
  }

  if (forceReset) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      GalleryImage.deleteMany({}),
      Review.deleteMany({}),
      Reservation.deleteMany({}),
      Order.deleteMany({}),
      SiteSettings.deleteMany({}),
      SiteContent.deleteMany({}),
      TeamMember.deleteMany({}),
    ]);
    await SiteSettings.create({ key: 'default' });
    await SiteContent.create({ key: 'default' });
    await TeamMember.insertMany(TEAM_SEED);
  }

  // 1. Seed Admin & Sample Customers
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@lafiora.com';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'LaFioraAdmin@2026';

  const adminUser = await User.create({
    name: 'Elena Vance (Maison Director)',
    email: adminEmail,
    phone: '+91 98000 00001',
    password: adminPassword,
    role: 'admin',
    address: 'La Fiora Flagship Salon',
  });

  const customer1 = await User.create({
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+91 98201 11223',
    password: 'Customer@2026',
    role: 'customer',
    address: '204 Seaface Residences, Bandra West, Mumbai 400050',
  });

  const customer2 = await User.create({
    name: 'Claire Dubois',
    email: 'claire@example.com',
    phone: '+91 98204 55667',
    password: 'Customer@2026',
    role: 'customer',
    address: '12 Pali Hill Terrace, Mumbai 400050',
  });

  // 2. Seed Categories
  const createdCategories = await Category.insertMany(
    CATEGORIES_SEED.map((c) => ({
      ...c,
      slug: slugify(c.name),
      isActive: true,
    }))
  );
  const categoryMap = new Map(createdCategories.map((c) => [c.name, c]));

  // 3. Seed Products
  const usedSlugs = new Set();
  const productDocs = PRODUCTS_SEED.map((p) => {
    let slug = slugify(p.name);
    while (usedSlugs.has(slug)) {
      slug = `${slug}-1`;
    }
    usedSlugs.add(slug);
    const cat = categoryMap.get(p.category);
    return {
      ...p,
      slug,
      category: cat._id,
      isAvailable: true,
    };
  });
  const createdProducts = await Product.insertMany(productDocs);

  // 4. Seed Gallery & Reviews
  await GalleryImage.insertMany(GALLERY_SEED);
  await Review.insertMany(REVIEWS_SEED);

  // 5. Seed Sample Orders across recent days for Admin Analytics
  const now = new Date();
  const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  const pRose = createdProducts[0];
  const pPizza = createdProducts.find((p) => p.name.includes('Margherita')) || createdProducts[1];
  const pPasta = createdProducts.find((p) => p.name.includes('Truffle')) || createdProducts[2];
  const pTart = createdProducts.find((p) => p.name.includes('Gold Dark Chocolate')) || createdProducts[3];
  const pWaffle = createdProducts.find((p) => p.name.includes('Liège Waffle')) || createdProducts[4];
  const pTonic = createdProducts.find((p) => p.name.includes('Espresso Tonic')) || createdProducts[5];

  const buildOrder = ({ orderNumber, user, items, status, orderType, createdAt }) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const taxAmount = Math.round(subtotal * 0.05);
    const deliveryFee = orderType === 'Delivery' && subtotal < 1200 ? 60 : 0;
    return {
      orderNumber,
      user: user._id,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone,
      orderType,
      deliveryAddress: orderType === 'Delivery' ? user.address : '',
      items: items.map((i) => ({
        product: i.product._id,
        name: i.product.name,
        image: i.product.image,
        price: i.price,
        quantity: i.quantity,
        dietaryType: i.product.dietaryType,
      })),
      subtotal,
      taxRate: 5,
      taxAmount,
      deliveryFee,
      totalAmount: subtotal + taxAmount + deliveryFee,
      paymentMethod: orderType === 'Delivery' ? 'Cash on Delivery' : 'Cash on Pickup',
      paymentStatus: status === 'Completed' ? 'Paid' : 'Pending',
      status,
      notes: 'Please include extra serviettes.',
      createdAt,
      updatedAt: createdAt,
    };
  };

  await Order.insertMany([
    buildOrder({
      orderNumber: 'LF-ORD-100421',
      user: customer1,
      items: [
        { product: pRose, price: pRose.price, quantity: 2 },
        { product: pTart, price: pTart.price, quantity: 1 },
      ],
      status: 'Completed',
      orderType: 'Pickup',
      createdAt: daysAgo(5),
    }),
    buildOrder({
      orderNumber: 'LF-ORD-100422',
      user: customer2,
      items: [
        { product: pPizza, price: pPizza.price, quantity: 1 },
        { product: pPasta, price: pPasta.price, quantity: 1 },
        { product: pTonic, price: pTonic.price, quantity: 2 },
      ],
      status: 'Completed',
      orderType: 'Delivery',
      createdAt: daysAgo(3),
    }),
    buildOrder({
      orderNumber: 'LF-ORD-100423',
      user: customer1,
      items: [
        { product: pWaffle, price: pWaffle.price, quantity: 2 },
        { product: pRose, price: pRose.price, quantity: 2 },
      ],
      status: 'Completed',
      orderType: 'Delivery',
      createdAt: daysAgo(1),
    }),
    buildOrder({
      orderNumber: 'LF-ORD-100424',
      user: customer2,
      items: [
        { product: pTart, price: pTart.price, quantity: 2 },
        { product: pTonic, price: pTonic.price, quantity: 1 },
      ],
      status: 'Pending',
      orderType: 'Pickup',
      createdAt: now,
    }),
  ]);

  // 6. Seed Sample Reservations
  const futureDate = (daysAhead) => {
    const d = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
    return d.toISOString().split('T')[0];
  };

  await Reservation.insertMany([
    {
      bookingCode: 'LF-RES-880101',
      user: customer1._id,
      fullName: customer1.name,
      email: customer1.email,
      phone: customer1.phone,
      date: futureDate(1),
      time: '19:30',
      guests: 2,
      seatingPreference: 'Garden Courtyard',
      specialRequests: 'Corner table near olive tree if possible.',
      status: 'Confirmed',
    },
    {
      bookingCode: 'LF-RES-880102',
      user: customer2._id,
      fullName: customer2.name,
      email: customer2.email,
      phone: customer2.phone,
      date: futureDate(2),
      time: '11:00',
      guests: 4,
      seatingPreference: 'Indoor Salon',
      specialRequests: 'Celebrating a birthday brunch.',
      status: 'Pending',
    },
  ]);

  console.log(`La Fiora seeded successfully! Admin: ${adminUser.email}`);
  return { seeded: true };
}

if (require.main === module) {
  const forceReset = process.argv.includes('--force');
  connectDB()
    .then(() => ensureSeeded(forceReset))
    .then((result) => {
      console.log('Seed finished:', result);
      return mongoose.disconnect();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { ensureSeeded };
