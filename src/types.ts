export type CategoryId = 'all' | 'steaks' | 'pasta' | 'seafood' | 'starters' | 'desserts' | 'cocktails';

export type LightingMode = 'warm-bistro' | 'candlelight' | 'golden-hour' | 'studio-spotlight' | 'daylight';

export interface IngredientSpotlight {
  name: string;
  origin: string;
  description: string;
  position3D: [number, number, number];
}

export interface WinePairing {
  name: string;
  type: string;
  year?: string;
  tastingNotes: string;
  pricePerGlass: number;
}

export interface NutritionInfo {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sodiumMg: number;
  glycemicIndex: 'Low' | 'Medium' | 'High';
  keyMicronutrients: string[];
}

export interface CustomOption {
  name: string;
  priceDelta: number;
  caloriesDelta: number;
}

export interface CustomOptionGroup {
  id: string;
  name: string;
  type: 'radio' | 'checkbox';
  required?: boolean;
  options: CustomOption[];
}

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  price: number;
  shortDescription: string;
  fullDescription: string;
  chefNotes: string;
  modelKey: 'wagyu-steak' | 'burrata-prosciutto' | 'salmon-bowl' | 'lobster-ravioli' | 'matcha-lava' | 'old-fashioned';
  image: string;
  prepTimeMinutes: number;
  rating: number;
  reviewCount: number;
  isChefSpecial?: boolean;
  isPopular?: boolean;
  tags: string[];
  nutrition: NutritionInfo;
  allergens: string[];
  dietary: ('Gluten-Free' | 'Keto' | 'Halal' | 'Vegan' | 'Vegetarian' | 'Dairy-Free' | 'Pescatarian')[];
  ingredients: IngredientSpotlight[];
  winePairing: WinePairing;
  customizationOptions: CustomOptionGroup[];
  inStock: boolean;
  stockQuantity: number;
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  portion: 'regular' | 'tasting' | 'double';
  selectedOptions: Record<string, string | string[]>;
  itemTotal: number;
  specialInstructions?: string;
  guestName?: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  portion: 'regular' | 'tasting' | 'double';
  selectedOptions: Record<string, string | string[]>;
  specialInstructions?: string;
  guestName?: string;
  status: 'pending' | 'preparing' | 'ready' | 'served';
  orderedAt: string;
  prepTimeMinutes: number;
}

export interface TableOrder {
  orderId: string;
  tableNumber: number;
  restaurantId: string;
  items: OrderItem[];
  status: 'placed' | 'kitchen-prep' | 'ready' | 'served' | 'paid';
  subtotal: number;
  tax: number;
  serviceFee: number;
  tipAmount: number;
  total: number;
  splitMode: 'single' | 'equal' | 'by-item';
  splitCount: number;
  paidBy: { guestName: string; amount: number; method: string; timestamp: string }[];
  createdAt: string;
}

export interface RestaurantTable {
  id: number;
  number: number;
  capacity: number;
  section: 'Patio Garden' | 'Main Dining Room' | 'Chef Counter' | 'Romantic Booth' | 'VIP Private Lounge';
  status: 'available' | 'reserved' | 'occupied';
  currentOrderId?: string;
}

export interface RestaurantInfo {
  id: string;
  name: string;
  tagline: string;
  cuisine: string;
  priceRange: '$$' | '$$$' | '$$$$';
  rating: number;
  reviewCount: number;
  address: string;
  neighborhood: string;
  coverImage: string;
  tables: RestaurantTable[];
  operatingHours: string;
}

export interface Reservation {
  id: string;
  restaurantId: string;
  restaurantName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  date: string;
  time: string;
  sectionPreference: string;
  tableNumber?: number;
  specialOccasion?: string;
  dietaryRequests?: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled';
  confirmationCode: string;
  createdAt: string;
}

export interface ServiceCall {
  id: string;
  tableNumber: number;
  type: 'water' | 'sommelier' | 'bill' | 'waiter' | 'cutlery';
  status: 'pending' | 'acknowledged' | 'resolved';
  timestamp: string;
}
