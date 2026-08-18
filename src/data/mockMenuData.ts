import { MenuItem, RestaurantInfo } from '../types';

export const RESTAURANTS: RestaurantInfo[] = [
  {
    id: 'lumina-prime',
    name: 'Lumina Prime Bistro & Raw Bar',
    tagline: 'Modern Gastronomy, Live Flame & 3D Culinary Art',
    cuisine: 'Modern French & American Steakhouse',
    priceRange: '$$$$',
    rating: 4.9,
    reviewCount: 382,
    address: '482 Grand Avenue, Waterfront District',
    neighborhood: 'Downtown Harbor',
    coverImage: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    operatingHours: '5:00 PM – 11:30 PM (Daily)',
    tables: [
      { id: 1, number: 1, capacity: 2, section: 'Romantic Booth', status: 'available' },
      { id: 2, number: 2, capacity: 2, section: 'Romantic Booth', status: 'occupied' },
      { id: 3, number: 3, capacity: 4, section: 'Main Dining Room', status: 'occupied' },
      { id: 4, number: 4, capacity: 4, section: 'Main Dining Room', status: 'available' },
      { id: 5, number: 5, capacity: 6, section: 'Main Dining Room', status: 'available' },
      { id: 6, number: 6, capacity: 2, section: 'Chef Counter', status: 'available' },
      { id: 7, number: 7, capacity: 2, section: 'Chef Counter', status: 'occupied' },
      { id: 8, number: 8, capacity: 4, section: 'Patio Garden', status: 'available' },
      { id: 9, number: 9, capacity: 6, section: 'Patio Garden', status: 'reserved' },
      { id: 10, number: 10, capacity: 8, section: 'VIP Private Lounge', status: 'available' },
    ]
  },
  {
    id: 'sakura-omakase',
    name: 'Sakura Flame & Robata Bar',
    tagline: 'Artisanal Japanese Robatayaki & Precision Nigiri',
    cuisine: 'Contemporary Japanese',
    priceRange: '$$$$',
    rating: 4.95,
    reviewCount: 512,
    address: '120 Bloom Street, Arts Pavilion',
    neighborhood: 'Cultural Quarter',
    coverImage: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80',
    operatingHours: '5:30 PM – 11:00 PM (Tue-Sun)',
    tables: [
      { id: 201, number: 1, capacity: 2, section: 'Chef Counter', status: 'available' },
      { id: 202, number: 2, capacity: 2, section: 'Chef Counter', status: 'occupied' },
      { id: 203, number: 3, capacity: 4, section: 'Main Dining Room', status: 'available' },
      { id: 204, number: 4, capacity: 6, section: 'VIP Private Lounge', status: 'available' },
    ]
  },
  {
    id: 'trattoria-nonna',
    name: 'Trattoria Della Nonna & Wine Cellar',
    tagline: 'Handmade Pasta, Aged Truffles & Old World Vintages',
    cuisine: 'Rustic Northern Italian',
    priceRange: '$$$',
    rating: 4.85,
    reviewCount: 428,
    address: '88 Olive Way, Little Italy',
    neighborhood: 'Historic District',
    coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    operatingHours: '4:30 PM – 10:30 PM (Daily)',
    tables: [
      { id: 301, number: 1, capacity: 2, section: 'Romantic Booth', status: 'available' },
      { id: 302, number: 2, capacity: 4, section: 'Patio Garden', status: 'available' },
      { id: 303, number: 3, capacity: 4, section: 'Main Dining Room', status: 'occupied' },
      { id: 304, number: 4, capacity: 8, section: 'Main Dining Room', status: 'available' },
    ]
  }
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'dish-wagyu-tomahawk',
    name: 'A5 Miyazaki Wagyu Ribeye & Bone Marrow',
    category: 'steaks',
    price: 94.00,
    shortDescription: '14oz Prime Japanese Wagyu grilled over binchotan charcoal with smoked sea salt and roasted bone marrow butter.',
    fullDescription: 'Certified A5 Miyazaki Japanese Black Cattle ribeye boasting intense marble score 11. Seared over Japanese binchotan charcoal for a caramelized crust with melt-in-your-mouth tenderness. Accompanied by roasted bone marrow seasoned with herbes de Provence, caramelized shallots, and Maldon smoked flake salt.',
    chefNotes: 'Chef recommendation: Medium-Rare to preserve the intramarrow oleic fat richness. Finished with a 15-year barrel aged balsamic reduction.',
    modelKey: 'wagyu-steak',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    prepTimeMinutes: 18,
    rating: 4.98,
    reviewCount: 142,
    isChefSpecial: true,
    isPopular: true,
    tags: ['A5 Wagyu', 'Charcoal Grilled', 'Chef Signature'],
    nutrition: {
      calories: 840,
      proteinG: 62,
      carbsG: 4,
      fatG: 64,
      fiberG: 1,
      sodiumMg: 680,
      glycemicIndex: 'Low',
      keyMicronutrients: ['Heme Iron (42% DV)', 'Zinc (65% DV)', 'Vitamin B12 (120% DV)', 'Oleic Acid (Omega-9)']
    },
    allergens: ['Dairy'],
    dietary: ['Keto', 'Gluten-Free', 'Halal'],
    ingredients: [
      {
        name: 'A5 Miyazaki Wagyu (BMS 11)',
        origin: 'Miyazaki Prefecture, Japan',
        description: 'World-renowned Kuroge Washu beef prized for ultra-fine marbling and delicate umami sweet finish.',
        position3D: [0, 0.4, 0]
      },
      {
        name: 'Roasted Bone Marrow Butter',
        origin: 'Sonoma Valley Farms',
        description: 'Whipped bone marrow steeped with French tarragon, garlic confit, and cracked tellicherry peppercorns.',
        position3D: [0.6, 0.5, 0.3]
      },
      {
        name: 'Organic Rosemary & Thyme Bundle',
        origin: 'Estate Herb Garden',
        description: 'Freshly harvested daily herbs torched tableside to release aromatic essential oils.',
        position3D: [-0.4, 0.6, -0.2]
      },
      {
        name: 'Maldon Smoked Flake Salt',
        origin: 'Essex, United Kingdom',
        description: 'Naturally smoked pyramid sea salt flakes lending delicate crunch and woodsmoke nuances.',
        position3D: [0.3, 0.35, -0.4]
      }
    ],
    winePairing: {
      name: 'Château Pontet-Canet Grand Cru Classé',
      type: 'Bordeaux Blend (Cabernet / Merlot)',
      year: '2016',
      tastingNotes: 'Velvety blackberry, graphite, and cedar with structured tannins cutting seamlessly through the marbled Wagyu fat.',
      pricePerGlass: 28.00
    },
    customizationOptions: [
      {
        id: 'doneness',
        name: 'Meat Temperature',
        type: 'radio',
        required: true,
        options: [
          { name: 'Rare (Warm Red Center, 125°F)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Medium-Rare (Chef Ideal, 135°F)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Medium (Warm Pink Center, 145°F)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Medium-Well (Slight Pink, 155°F)', priceDelta: 0, caloriesDelta: 0 },
        ]
      },
      {
        id: 'enhancements',
        name: 'Chef Luxury Add-ons',
        type: 'checkbox',
        options: [
          { name: 'Shaved Fresh Italian Black Truffle (5g)', priceDelta: 16.00, caloriesDelta: 15 },
          { name: 'Butter-Poached Coldwater Lobster Tail', priceDelta: 24.00, caloriesDelta: 140 },
          { name: 'Charred Wild Foraged Morel Mushrooms', priceDelta: 12.00, caloriesDelta: 45 },
          { name: 'Extra Torched Roasted Garlic Head', priceDelta: 4.00, caloriesDelta: 30 }
        ]
      }
    ],
    inStock: true,
    stockQuantity: 8
  },
  {
    id: 'dish-burrata-prosciutto',
    name: 'Artisanal Pugliese Burrata & 24-Mo Prosciutto',
    category: 'starters',
    price: 26.00,
    shortDescription: 'Creamy hand-pulled burrata, 24-month aged Prosciutto di Parma, heirloom tomatoes, basil oil and aged balsamic.',
    fullDescription: 'Directly imported Pugliese burrata cheese featuring a firm mozzarella pouch yielding to stracciatella and sweet cream. Accompanied by whisper-thin ribbons of 24-month aged Prosciutto di Parma, sun-ripened organic heirloom cherry tomatoes, cold-pressed Sicilian olive oil, micro basil, and 12-year Modena balsamic pearls.',
    chefNotes: 'Serve with grilled sourdough points rubbed with raw garlic. Break open the burrata pouch over the tomatoes.',
    modelKey: 'burrata-prosciutto',
    image: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=800&q=80',
    prepTimeMinutes: 10,
    rating: 4.92,
    reviewCount: 96,
    isChefSpecial: false,
    isPopular: true,
    tags: ['Fresh Daily', 'Imported', 'Italian Antipasti'],
    nutrition: {
      calories: 520,
      proteinG: 28,
      carbsG: 12,
      fatG: 40,
      fiberG: 2,
      sodiumMg: 740,
      glycemicIndex: 'Low',
      keyMicronutrients: ['Calcium (45% DV)', 'Vitamin A (22% DV)', 'Lycopene (Tomatoes)', 'Probiotics']
    },
    allergens: ['Dairy'],
    dietary: ['Keto', 'Gluten-Free'],
    ingredients: [
      {
        name: 'Pugliese Stracciatella Burrata',
        origin: 'Andria, Puglia, Italy',
        description: 'Fresh buffalo milk curd filled with silky hand-shredded stracciatella and fresh panna.',
        position3D: [0, 0.45, 0]
      },
      {
        name: '24-Month Prosciutto di Parma DOP',
        origin: 'Langhirano, Parma, Italy',
        description: 'Cured naturally with Mediterranean breezes and sea salt for buttery sweetness.',
        position3D: [0.5, 0.35, 0.2]
      },
      {
        name: 'Heirloom Sunburst Tomatoes',
        origin: 'Ojai Organics, California',
        description: 'Vine-ripened multicolored heirloom tomatoes macerated in extra virgin olive oil.',
        position3D: [-0.4, 0.3, 0.3]
      },
      {
        name: '12-Year Aceto Balsamico Tradizionale',
        origin: 'Modena, Italy',
        description: 'Dense syrupy dark vinegar aged in cherry, oak, and chestnut casks.',
        position3D: [0.2, 0.5, -0.3]
      }
    ],
    winePairing: {
      name: 'Vermentino di Sardegna DOC',
      type: 'Crisp Mineral White',
      year: '2023',
      tastingNotes: 'Bright saline minerality, white peach, and fresh herbs balancing the lush cream of the burrata.',
      pricePerGlass: 16.00
    },
    customizationOptions: [
      {
        id: 'bread',
        name: 'Bread Accompaniment',
        type: 'radio',
        required: true,
        options: [
          { name: 'Charred Artisan Garlic Sourdough', priceDelta: 0, caloriesDelta: 160 },
          { name: 'Gluten-Free Seeded Crispbread', priceDelta: 2.00, caloriesDelta: 90 },
          { name: 'No Bread (Strict Keto)', priceDelta: 0, caloriesDelta: 0 }
        ]
      },
      {
        id: 'addons',
        name: 'Additions',
        type: 'checkbox',
        options: [
          { name: 'Wild Fig & Honey Compote', priceDelta: 4.00, caloriesDelta: 60 },
          { name: 'Toasted Pine Nuts & Basil Pesto Drizzle', priceDelta: 3.50, caloriesDelta: 85 }
        ]
      }
    ],
    inStock: true,
    stockQuantity: 15
  },
  {
    id: 'dish-salmon-bowl',
    name: 'Flame-Torched King Salmon & Avocado Bowl',
    category: 'seafood',
    price: 34.00,
    shortDescription: 'Wild Ora King salmon sashimi torched with yuzu-kosho glaze, hass avocado, edamame, and crispy shallots.',
    fullDescription: 'New Zealand Ora King Salmon sashimi lightly flame-kissed to release rich natural lipids. Placed over heirloom black forbidden rice with sliced Hass avocado, young organic edamame pods, yuzu tobiko caviar, pickled ginger blossoms, cucumber ribbon, and toasted nori strips with ponzu-truffle vinaigrette.',
    chefNotes: 'High in clean Omega-3 fatty acids. Torched tableside for aromatic crisp exterior and sashimi-grade silky interior.',
    modelKey: 'salmon-bowl',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    prepTimeMinutes: 12,
    rating: 4.95,
    reviewCount: 184,
    isChefSpecial: false,
    isPopular: true,
    tags: ['Wild Seafood', 'Omega-3 Rich', 'Gluten-Free Available'],
    nutrition: {
      calories: 610,
      proteinG: 44,
      carbsG: 48,
      fatG: 28,
      fiberG: 9,
      sodiumMg: 520,
      glycemicIndex: 'Low',
      keyMicronutrients: ['Omega-3 DHA/EPA (3.4g)', 'Vitamin D (110% DV)', 'Potassium (28% DV)', 'Astaxanthin']
    },
    allergens: ['Fish', 'Soy', 'Sesame'],
    dietary: ['Pescatarian', 'Dairy-Free'],
    ingredients: [
      {
        name: 'Wild Ora King Salmon Sashimi',
        origin: 'Marlborough Sounds, New Zealand',
        description: 'The "Wagyu of the Sea" with vibrant natural coral color and high monounsaturated fat content.',
        position3D: [0, 0.42, 0]
      },
      {
        name: 'Hass Avocado Rosette',
        origin: 'Carpinteria, California',
        description: 'Perfect ripeness avocado fan seasoned with lime zest and togarashi chili.',
        position3D: [-0.45, 0.38, 0.2]
      },
      {
        name: 'Yuzu Tobiko Flying Fish Roe',
        origin: 'Kagoshima, Japan',
        description: 'Golden crunchy caviar infused with aromatic Japanese yuzu citrus juice.',
        position3D: [0.35, 0.48, -0.25]
      },
      {
        name: 'Heirloom Forbidden Black Rice',
        origin: 'Lundberg Family Farms',
        description: 'Antioxidant-dense ancient grain with nutty aromatics and chewy texture.',
        position3D: [0, 0.2, 0]
      }
    ],
    winePairing: {
      name: 'Domaine Drouhin Rosé de Pinot Noir',
      type: 'Dry Rosé',
      year: '2022',
      tastingNotes: 'Crisp wild strawberry, pink grapefruit, and wet stone creating high vibrance with fatty King Salmon.',
      pricePerGlass: 17.00
    },
    customizationOptions: [
      {
        id: 'base',
        name: 'Grain Base',
        type: 'radio',
        required: true,
        options: [
          { name: 'Organic Forbidden Black Rice', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Japanese Sushi Rice (Seasoned)', priceDelta: 0, caloriesDelta: 20 },
          { name: 'Riced Cauliflower & Sesame (Keto)', priceDelta: 2.00, caloriesDelta: -160 }
        ]
      },
      {
        id: 'spiciness',
        name: 'Spiciness Level',
        type: 'radio',
        required: true,
        options: [
          { name: 'Mild (Citrus Yuzu Ponzu)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Medium (Spicy Togarashi Aioli)', priceDelta: 0, caloriesDelta: 40 },
          { name: 'Fiery (Fermented Habanero Ponzu)', priceDelta: 0, caloriesDelta: 10 }
        ]
      }
    ],
    inStock: true,
    stockQuantity: 12
  },
  {
    id: 'dish-lobster-ravioli',
    name: 'Maine Lobster & Ricotta Pillow Ravioli',
    category: 'pasta',
    price: 42.00,
    shortDescription: 'Handmade saffron pasta pillows stuffed with sweet butter-poached Maine lobster and sheep milk ricotta in sage butter.',
    fullDescription: 'Hand-rolled egg yolk pasta infused with Iranian saffron ribbons, encasing tender wild Maine lobster claw meat and fresh sheep milk ricotta. Gently simmered in brown noisette butter with crispy organic sage leaves, shaved summer truffles, and finished with a citrus lobster bisque emulsion.',
    chefNotes: 'Pasta rolled fresh at 4:00 PM daily. Cooked al dente to retain delicate pasta bite against the succulent lobster filling.',
    modelKey: 'lobster-ravioli',
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    prepTimeMinutes: 15,
    rating: 4.96,
    reviewCount: 167,
    isChefSpecial: true,
    isPopular: true,
    tags: ['Handmade Pasta', 'Live Lobster', 'Chef Favorite'],
    nutrition: {
      calories: 680,
      proteinG: 38,
      carbsG: 56,
      fatG: 34,
      fiberG: 3,
      sodiumMg: 590,
      glycemicIndex: 'Medium',
      keyMicronutrients: ['Zinc (35% DV)', 'Selenium (60% DV)', 'Vitamin B12 (80% DV)', 'Saffron Carotenoids']
    },
    allergens: ['Shellfish', 'Dairy', 'Gluten', 'Eggs'],
    dietary: ['Pescatarian'],
    ingredients: [
      {
        name: 'Wild Coldwater Maine Lobster',
        origin: 'Stonington, Maine',
        description: 'Sweet hand-picked claw and knuckle lobster meat gently poached in cultured butter.',
        position3D: [0, 0.4, 0]
      },
      {
        name: 'Saffron Yolk Pasta Dough',
        origin: 'House Made Daily',
        description: 'Flour Tipo 00 kneaded with pasture-raised golden yolks and steeped red saffron strands.',
        position3D: [-0.35, 0.35, 0.3]
      },
      {
        name: 'Brown Butter Sage Emulsion',
        origin: 'Normandy Beurre d’Isigny',
        description: 'Cultured French butter browned until nutty and infused with crisp whole sage leaves.',
        position3D: [0.4, 0.25, -0.2]
      },
      {
        name: 'Black Summer Truffles',
        origin: 'Norcia, Umbria, Italy',
        description: 'Delicately shaved at the table for earthy, forest-floor aromatics.',
        position3D: [0.1, 0.52, 0.2]
      }
    ],
    winePairing: {
      name: 'Meursault 1er Cru "Les Charmes"',
      type: 'Burgundy White Chardonnay',
      year: '2020',
      tastingNotes: 'Hazelnut, toasted brioche, and Meyer lemon notes harmonizing with brown butter and sweet lobster meat.',
      pricePerGlass: 26.00
    },
    customizationOptions: [
      {
        id: 'truffle',
        name: 'Truffle Shaving',
        type: 'radio',
        required: true,
        options: [
          { name: 'Standard Shaved Truffles (Included)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Double Shaved Black Truffles (+5g)', priceDelta: 14.00, caloriesDelta: 10 },
          { name: 'No Truffles (Pure Lobster Focus)', priceDelta: 0, caloriesDelta: 0 }
        ]
      },
      {
        id: 'cheese',
        name: 'Parmigiano-Reggiano',
        type: 'radio',
        required: true,
        options: [
          { name: 'Fresh 36-Month Cravero Vacche Rosse (Tableside Grated)', priceDelta: 0, caloriesDelta: 45 },
          { name: 'Light Cheese', priceDelta: 0, caloriesDelta: 20 },
          { name: 'No Cheese', priceDelta: 0, caloriesDelta: 0 }
        ]
      }
    ],
    inStock: true,
    stockQuantity: 10
  },
  {
    id: 'dish-matcha-lava',
    name: 'Kyoto Ceremonial Matcha Molten Lava Cake',
    category: 'desserts',
    price: 19.00,
    shortDescription: 'Warm Uji matcha cake with a luscious flowing white chocolate-matcha core, Madagascar vanilla gelato, and raspberry dust.',
    fullDescription: 'Baked to order individual cake utilizing single-estate ceremonial grade green tea from Uji, Kyoto. When sliced, a steaming molten center of Valrhona Ivoire white chocolate and emerald matcha flows across the plate. Paired with house-churned Madagascar bourbon vanilla bean gelato and freeze-dried raspberry crumble.',
    chefNotes: 'Please allow 12 minutes for oven baking. Best experienced when eaten immediately while hot and cold contrast is peak.',
    modelKey: 'matcha-lava',
    image: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80',
    prepTimeMinutes: 12,
    rating: 4.97,
    reviewCount: 220,
    isChefSpecial: true,
    isPopular: true,
    tags: ['Molten Core', 'Ceremonial Matcha', 'Baked to Order'],
    nutrition: {
      calories: 460,
      proteinG: 8,
      carbsG: 52,
      fatG: 24,
      fiberG: 3,
      sodiumMg: 180,
      glycemicIndex: 'Medium',
      keyMicronutrients: ['EGCG Antioxidants (Catechins)', 'L-Theanine (Calm Focus)', 'Calcium (18% DV)']
    },
    allergens: ['Dairy', 'Gluten', 'Eggs'],
    dietary: ['Vegetarian'],
    ingredients: [
      {
        name: 'Ceremonial Grade Uji Matcha',
        origin: 'Uji, Kyoto, Japan',
        description: 'Shade-grown, granite stone-ground tencha tea leaves delivering vivid emerald color and rich umami sweetness.',
        position3D: [0, 0.45, 0]
      },
      {
        name: 'Valrhona 35% Ivoire White Chocolate',
        origin: 'Tain-l’Hermitage, France',
        description: 'Pure cocoa butter with notes of warm milk and natural vanilla creating the molten center.',
        position3D: [0.1, 0.35, 0.1]
      },
      {
        name: 'Madagascar Vanilla Bean Gelato',
        origin: 'House Churned',
        description: 'Whole organic milk steeped with split planifolia bourbon vanilla beans.',
        position3D: [-0.45, 0.4, -0.2]
      },
      {
        name: 'Freeze-Dried Organic Raspberries',
        origin: 'Willamette Valley, Oregon',
        description: 'Tart crimson dust balancing the sweet richness of the white chocolate core.',
        position3D: [0.4, 0.3, 0.3]
      }
    ],
    winePairing: {
      name: 'Château d’Yquem Sauternes 1er Cru Supérieur',
      type: 'Noble Rot Dessert Wine',
      year: '2017',
      tastingNotes: 'Candied apricot, honeyed ginger, and saffron pairing exquisitely with matcha bitterness.',
      pricePerGlass: 32.00
    },
    customizationOptions: [
      {
        id: 'gelato',
        name: 'Gelato Selection',
        type: 'radio',
        required: true,
        options: [
          { name: 'Madagascar Bourbon Vanilla (Chef Default)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Roasted Black Sesame Gelato', priceDelta: 1.50, caloriesDelta: 20 },
          { name: 'Dairy-Free Coconut Milk Gelato (Vegan)', priceDelta: 2.00, caloriesDelta: -10 }
        ]
      },
      {
        id: 'garnish',
        name: 'Edible Gold Leaf',
        type: 'checkbox',
        options: [
          { name: '24K Kanazawa Edible Gold Leaf Flakes', priceDelta: 5.00, caloriesDelta: 0 }
        ]
      }
    ],
    inStock: true,
    stockQuantity: 14
  },
  {
    id: 'dish-old-fashioned',
    name: 'Smoked Cedarwood Bourbon Old Fashioned',
    category: 'cocktails',
    price: 22.00,
    shortDescription: 'Small-batch Kentucky bourbon, demerara, Angostura & orange bitters, smoked under a glass cloche with Pacific cedar chips.',
    fullDescription: 'Handcrafted cocktail featuring Weller 12-Year Bourbon infused with charred Madagascar vanilla pod and demerara sugar cube. Stirred to exact dilution over hand-carved crystal ice sphere, with flamed Valencia orange peel and Luxardo maraschino cherry. Presented under an illuminated glass cloche infused with smoking Pacific cedar shavings.',
    chefNotes: 'Remove the cloche at your table to release the fragrant cedarwood aroma before your first sip.',
    modelKey: 'old-fashioned',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
    prepTimeMinutes: 5,
    rating: 4.99,
    reviewCount: 290,
    isChefSpecial: true,
    isPopular: true,
    tags: ['Tableside Smoke', 'Small Batch Bourbon', 'Craft Cocktail'],
    nutrition: {
      calories: 195,
      proteinG: 0,
      carbsG: 6,
      fatG: 0,
      fiberG: 0,
      sodiumMg: 5,
      glycemicIndex: 'Low',
      keyMicronutrients: ['Antioxidant Polyphenols (Oak Cask Aging)', 'Citrus Bioflavonoids']
    },
    allergens: [],
    dietary: ['Vegan', 'Gluten-Free', 'Dairy-Free'],
    ingredients: [
      {
        name: 'Weller 12-Year Wheated Bourbon',
        origin: 'Frankfort, Kentucky',
        description: 'Aged in charred American white oak for notes of vanilla, toasted almond, and deep caramel.',
        position3D: [0, 0.4, 0]
      },
      {
        name: 'Crystal Clear Hand-Carved Ice Sphere',
        origin: 'Directionally Frozen In-House',
        description: 'Minus-20°F ultra-dense ice providing minimal dilution and maximum chilling.',
        position3D: [0, 0.45, 0]
      },
      {
        name: 'Pacific Red Cedarwood Smoke',
        origin: 'Olympic Peninsula, Washington',
        description: 'Cold-smoked tableside inside the glass cloche for aromatic pine and sweet embers note.',
        position3D: [0, 0.7, 0]
      },
      {
        name: 'Torched Valencia Orange Wheel & Luxardo Cherry',
        origin: 'Ojai Valley & Verona, Italy',
        description: 'Expressed oils flamed over the cocktail glass with dark candied black cherry garnish.',
        position3D: [0.25, 0.55, 0.2]
      }
    ],
    winePairing: {
      name: 'Pair with A5 Wagyu Ribeye or Dark Chocolate Dessert',
      type: 'Digestif & Cocktail Experience',
      tastingNotes: 'The charred wood tannins and citrus oils cut through the rich marbling of prime cuts.',
      pricePerGlass: 22.00
    },
    customizationOptions: [
      {
        id: 'spirit',
        name: 'Bourbon / Rye Selection',
        type: 'radio',
        required: true,
        options: [
          { name: 'Weller 12-Year Wheated Bourbon (Default)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'WhistlePig 10-Year Small Batch Rye (Spicy)', priceDelta: 4.00, caloriesDelta: 0 },
          { name: 'Pappy Van Winkle 15-Year Family Reserve', priceDelta: 45.00, caloriesDelta: 0 }
        ]
      },
      {
        id: 'smoke',
        name: 'Smoke Aromatics',
        type: 'radio',
        required: true,
        options: [
          { name: 'Pacific Red Cedar (Warm Woodsy)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'Cherrywood & Cinnamon Bark (Sweet & Spiced)', priceDelta: 0, caloriesDelta: 0 },
          { name: 'French Oak Wine Barrel Staves (Vanilla & Wine)', priceDelta: 2.00, caloriesDelta: 0 }
        ]
      }
    ],
    inStock: true,
    stockQuantity: 25
  }
];
