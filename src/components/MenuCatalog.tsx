import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Flame,
  Wine,
  HeartPulse,
  ShoppingBag,
  Eye,
  Calendar,
  ChefHat,
  Star,
  Clock,
  Check,
  AlertCircle,
  Camera,
  Bot
} from 'lucide-react';
import { MenuItem, CategoryId, RestaurantInfo, CartItem } from '../types';

interface MenuCatalogProps {
  restaurant: RestaurantInfo;
  menuItems: MenuItem[];
  cartCount: number;
  tableNumber: number;
  onChangeTableNumber: (num: number) => void;
  onOpenARViewer: (item: MenuItem) => void;
  onQuickAddToCart: (item: MenuItem) => void;
  onOpenCart: () => void;
  onOpenReservations: () => void;
  onOpenOperations: () => void;
  onOpenAISommelier: (item?: MenuItem) => void;
}

export const MenuCatalog: React.FC<MenuCatalogProps> = ({
  restaurant,
  menuItems,
  cartCount,
  tableNumber,
  onChangeTableNumber,
  onOpenARViewer,
  onQuickAddToCart,
  onOpenCart,
  onOpenReservations,
  onOpenOperations,
  onOpenAISommelier,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDietaryFilter, setActiveDietaryFilter] = useState<string | null>(null);

  const categories: { id: CategoryId; label: string }[] = [
    { id: 'all', label: 'Complete Menu' },
    { id: 'steaks', label: 'Prime Cuts & Wagyu' },
    { id: 'seafood', label: 'Raw Bar & Seafood' },
    { id: 'pasta', label: 'Handmade Pasta' },
    { id: 'starters', label: 'Antipasti & Starters' },
    { id: 'desserts', label: 'Decadent Desserts' },
    { id: 'cocktails', label: 'Smoked Cocktails' },
  ];

  const dietaryTags = ['Gluten-Free', 'Keto', 'Halal', 'Vegan', 'Pescatarian'];

  // Filtered menu items
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesDietary = !activeDietaryFilter || item.dietary.includes(activeDietaryFilter as any);

    return matchesCategory && matchesSearch && matchesDietary;
  });

  return (
    <div id="menu-catalog-container" className="min-h-screen bg-[#0A0A0B] text-zinc-100 pb-28">
      
      {/* Top Brand Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0B]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-[#0A0A0B] rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-wider text-white uppercase font-mono">
                  LUMINA AR DINE
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 text-[10px] font-mono font-bold tracking-wider">
                  3D SPATIAL MENU
                </span>
              </div>
              <p className="text-xs text-zinc-400 truncate max-w-xs">{restaurant.name}</p>
            </div>
          </div>

          {/* Table Selector & Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Table Badge / Selector */}
            <div className="flex items-center gap-1.5 bg-[#111114] border border-white/10 rounded-xl px-3 py-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-zinc-400">Table:</span>
              <select
                value={tableNumber}
                onChange={(e) => onChangeTableNumber(Number(e.target.value))}
                className="bg-transparent text-cyan-300 font-bold font-mono focus:outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => (
                  <option key={t} value={t} className="bg-[#111114] text-white">
                    #{t}
                  </option>
                ))}
              </select>
            </div>

            {/* Book Table Button */}
            <button
              id="header-reservations-btn"
              onClick={onOpenReservations}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111114] hover:bg-[#16161A] border border-white/10 hover:border-cyan-500/40 text-zinc-300 hover:text-white text-xs font-semibold transition-all shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Book Table</span>
            </button>

            {/* Operations / Kitchen KDS Sync */}
            <button
              id="header-operations-btn"
              onClick={onOpenOperations}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111114] hover:bg-[#16161A] border border-white/10 hover:border-cyan-500/40 text-cyan-400 text-xs font-semibold transition-all"
              title="Staff & Kitchen POS Sync"
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-mono">OPERATIONS SYNC</span>
            </button>

            {/* AI Sommelier Button */}
            <button
              id="header-ai-sommelier-btn"
              onClick={() => onOpenAISommelier()}
              className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500/15 to-teal-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/25 transition-all"
            >
              <Bot className="w-3.5 h-3.5 text-cyan-400" />
              <span>AI Sommelier</span>
            </button>

            {/* Cart Tray Button */}
            <button
              id="header-cart-btn"
              onClick={onOpenCart}
              className="relative p-2.5 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Table Tray</span>
              {cartCount > 0 && (
                <span className="w-5 h-5 rounded-md bg-[#0A0A0B] text-cyan-400 text-[11px] font-mono flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Welcome & Filter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 space-y-5">
        
        {/* Banner Info */}
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-[#111114] via-[#111114] to-[#16161A] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xl">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-widest">
              <Camera className="w-3.5 h-3.5" />
              <span>Interactive AR 3D Spatial Dining</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight font-sans">
              Visualize Your Culinary Journey in Real-Time 3D
            </h2>
            <p className="text-xs md:text-sm text-zinc-400 leading-relaxed">
              Place dishes directly on your table with simulated lighting, inspect farm-to-table ingredient provenance, and analyze live macronutrient overlays.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden md:block">
              <div className="text-xs text-zinc-500 font-mono">Curated by</div>
              <div className="text-sm font-bold text-white">Executive Chef & Sommelier</div>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center gap-1.5 text-xs font-mono font-bold">
              <Star className="w-4 h-4 fill-cyan-400 text-cyan-400" />
              <span>4.98 Rating</span>
            </div>
          </div>
        </div>

        {/* Search Bar & Dietary Filter Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Wagyu, lobster, burrata, cocktails, allergens..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111114] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Dietary Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              onClick={() => setActiveDietaryFilter(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-all ${
                activeDietaryFilter === null
                  ? 'bg-zinc-800 text-white border-zinc-600 font-bold'
                  : 'bg-[#111114] border-white/10 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              ALL DIETS
            </button>
            {dietaryTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveDietaryFilter(activeDietaryFilter === tag ? null : tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border whitespace-nowrap transition-all ${
                  activeDietaryFilter === tag
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 font-bold'
                    : 'bg-[#111114] border-white/10 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tag.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-b border-white/10 pb-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 font-bold shadow-lg shadow-cyan-500/20'
                  : 'bg-[#111114] hover:bg-[#16161A] text-zinc-400 hover:text-zinc-200 border border-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dish Grid Catalog */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {filteredItems.length === 0 ? (
          <div className="p-16 text-center text-zinc-500 space-y-3 bg-[#111114] rounded-2xl border border-white/10">
            <AlertCircle className="w-12 h-12 mx-auto stroke-[1.5] text-zinc-700" />
            <p className="text-base font-semibold text-zinc-400">No matching culinary dishes found</p>
            <p className="text-xs text-zinc-600 font-mono">Try clearing filters or search terms</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                id={`menu-card-${item.id}`}
                className="group relative rounded-2xl bg-[#111114] border border-white/10 hover:border-cyan-500/50 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10"
              >
                {/* Image & AR Model Badge */}
                <div className="relative h-56 w-full overflow-hidden bg-black">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-black/50" />

                  {/* 3D AR Interactive Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A0A0B]/85 border border-cyan-400/50 backdrop-blur-md text-cyan-400 text-[11px] font-mono font-bold shadow-lg">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
                    <span>3D MODEL READY</span>
                  </div>

                  {/* Rating & Prep Time */}
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0A0A0B]/85 border border-white/10 backdrop-blur-md text-white text-xs font-mono font-semibold">
                      <Star className="w-3 h-3 fill-cyan-400 text-cyan-400" />
                      <span>{item.rating}</span>
                    </div>
                  </div>

                  {/* Dietary tags */}
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
                    {item.dietary.slice(0, 3).map((d) => (
                      <span
                        key={d}
                        className="px-2 py-0.5 rounded bg-[#0A0A0B]/90 border border-white/10 text-[10px] font-mono text-zinc-300 backdrop-blur-sm"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors leading-tight">
                        {item.name}
                      </h3>
                      <div className="font-mono text-lg font-black text-cyan-400 shrink-0">
                        ${item.price.toFixed(2)}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {item.shortDescription}
                    </p>

                    {/* Caloric & Macronutrient preview */}
                    <div className="flex items-center gap-3 pt-1 text-[11px] text-zinc-400 font-mono">
                      <span className="flex items-center gap-1 text-white font-bold">
                        <Flame className="w-3 h-3 text-cyan-400" /> {item.nutrition.calories} kcal
                      </span>
                      <span>•</span>
                      <span>P: {item.nutrition.proteinG}g</span>
                      <span>•</span>
                      <span>C: {item.nutrition.carbsG}g</span>
                      <span>•</span>
                      <span>F: {item.nutrition.fatG}g</span>
                    </div>
                  </div>

                  {/* Actions: View in AR vs Quick Add */}
                  <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                    <button
                      id={`view-ar-${item.id}`}
                      onClick={() => onOpenARViewer(item)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/15 transition-all"
                    >
                      <Camera className="w-4 h-4" />
                      <span>View in AR & 3D</span>
                    </button>

                    <button
                      id={`quick-add-${item.id}`}
                      onClick={() => onQuickAddToCart(item)}
                      className="p-2.5 rounded-xl bg-[#16161A] hover:bg-zinc-800 text-zinc-200 hover:text-white border border-white/10 hover:border-cyan-500/40 transition-colors"
                      title="Quick Add to Order"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
