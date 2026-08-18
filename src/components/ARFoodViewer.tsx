import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Sun,
  Flame,
  Camera,
  Layers,
  HeartPulse,
  Wine,
  AlertTriangle,
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  RefreshCw,
  Info,
  Sliders,
  Check,
  Bot,
  Volume2,
  Share2
} from 'lucide-react';
import { MenuItem, LightingMode, IngredientSpotlight, CartItem } from '../types';
import { ThreeFoodScene } from './ThreeFoodScene';

interface ARFoodViewerProps {
  menuItem: MenuItem;
  onAddToCart: (cartItem: CartItem) => void;
  onOpenAISommelier: (menuItem: MenuItem) => void;
  onClose: () => void;
}

export const ARFoodViewer: React.FC<ARFoodViewerProps> = ({
  menuItem,
  onAddToCart,
  onOpenAISommelier,
  onClose
}) => {
  // AR & Camera State
  const [useCamera, setUseCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Lighting & Visual Effects
  const [lightingMode, setLightingMode] = useState<LightingMode>('warm-bistro');
  const [lightIntensity, setLightIntensity] = useState(1.15);
  const [showSteam, setShowSteam] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [tableBackground, setTableBackground] = useState<'walnut' | 'marble' | 'candlelit' | 'slate'>('walnut');

  // Portion & Customization
  const [portion, setPortion] = useState<'regular' | 'tasting' | 'double'>('regular');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string | string[]>>({});
  const [selectedIngredient, setSelectedIngredient] = useState<IngredientSpotlight | null>(null);
  const [activeTab, setActiveTab] = useState<'nutrition' | 'pairing' | 'custom' | 'story'>('nutrition');
  const [quantity, setQuantity] = useState(1);
  const [isAddedSuccess, setIsAddedSuccess] = useState(false);

  // Initialize default options
  useEffect(() => {
    const initialOpts: Record<string, string | string[]> = {};
    menuItem.customizationOptions.forEach(group => {
      if (group.type === 'radio' && group.options.length > 0) {
        initialOpts[group.id] = group.options[0].name;
      } else if (group.type === 'checkbox') {
        initialOpts[group.id] = [];
      }
    });
    setSelectedOptions(initialOpts);
    setSelectedIngredient(menuItem.ingredients[0] || null);
  }, [menuItem]);

  // Camera Management
  useEffect(() => {
    if (useCamera) {
      navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setCameraError(null);
        })
        .catch((err) => {
          console.warn('Camera access denied or unavailable:', err);
          setCameraError('Camera access unavailable. Using high-res simulated table backdrop.');
          setUseCamera(false);
        });
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [useCamera]);

  // Portion multiplier calculation
  const portionMultiplier = portion === 'tasting' ? 0.8 : portion === 'double' ? 1.7 : 1.0;
  const portionScale = portion === 'tasting' ? 0.85 : portion === 'double' ? 1.25 : 1.0;

  // Additional cost & calories from selected options
  let addonPrice = 0;
  let addonCalories = 0;
  const activeAddonNames: string[] = [];

  menuItem.customizationOptions.forEach(group => {
    const val = selectedOptions[group.id];
    if (typeof val === 'string') {
      const match = group.options.find(o => o.name === val);
      if (match) {
        addonPrice += match.priceDelta;
        addonCalories += match.caloriesDelta;
      }
    } else if (Array.isArray(val)) {
      val.forEach(itemName => {
        const match = group.options.find(o => o.name === itemName);
        if (match) {
          addonPrice += match.priceDelta;
          addonCalories += match.caloriesDelta;
          activeAddonNames.push(itemName);
        }
      });
    }
  });

  const baseItemPrice = menuItem.price * portionMultiplier;
  const singleUnitPrice = baseItemPrice + addonPrice;
  const totalItemPrice = singleUnitPrice * quantity;
  const totalCalories = Math.round(menuItem.nutrition.calories * portionMultiplier + addonCalories);

  // Background Table Stylings
  const tableBackgroundStyles: Record<string, string> = {
    walnut: 'radial-gradient(circle at center, #2e1e17 0%, #150d09 100%)',
    marble: 'radial-gradient(circle at center, #2b303c 0%, #13171f 100%)',
    candlelit: 'radial-gradient(circle at center, #3d140a 0%, #140502 100%)',
    slate: 'radial-gradient(circle at center, #23272e 0%, #0d0f12 100%)',
  };

  const handleAddToCartClick = () => {
    const newCartItem: CartItem = {
      cartItemId: `${menuItem.id}-${Date.now()}`,
      menuItem,
      quantity,
      portion,
      selectedOptions,
      itemTotal: totalItemPrice,
      specialInstructions: '',
    };
    onAddToCart(newCartItem);
    setIsAddedSuccess(true);
    setTimeout(() => setIsAddedSuccess(false), 2000);
  };

  return (
    <div id="ar-food-viewer-modal" className="fixed inset-0 z-50 bg-[#0A0A0B]/95 flex flex-col md:flex-row backdrop-blur-xl overflow-hidden animate-in fade-in duration-300">
      
      {/* LEFT / TOP: 3D AR Stage */}
      <div className="relative flex-1 h-[55vh] md:h-full flex flex-col overflow-hidden">
        
        {/* Background Layer (Live Camera or Luxury Table Backdrop) */}
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            background: useCamera ? '#000000' : tableBackgroundStyles[tableBackground],
          }}
        >
          {useCamera && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover opacity-80"
            />
          )}

          {/* Table Surface Grid / Shadow Plane */}
          {!useCamera && (
            <div className="absolute inset-0 geo-grid pointer-events-none opacity-60" />
          )}
        </div>

        {/* Top AR Controls Toolbar */}
        <div className="relative z-20 flex items-center justify-between p-4 bg-gradient-to-b from-[#0A0A0B]/90 to-transparent">
          <div className="flex items-center gap-2">
            <button
              id="ar-close-btn"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-[#111114]/90 hover:bg-[#16161A] text-zinc-300 hover:text-white border border-white/10 hover:border-cyan-500/40 shadow-lg backdrop-blur-md transition-colors"
              title="Exit 3D View"
            >
              ✕
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-xs font-mono font-semibold uppercase tracking-widest text-cyan-400">
                  AR 3D Tabletop Studio
                </span>
              </div>
              <h2 className="text-lg font-bold text-white tracking-tight font-sans">{menuItem.name}</h2>
            </div>
          </div>

          {/* Right Mode Actions */}
          <div className="flex items-center gap-2">
            {/* Live Camera AR Mode Toggle */}
            <button
              id="ar-camera-toggle"
              onClick={() => setUseCamera(!useCamera)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-medium border shadow-lg backdrop-blur-md transition-all ${
                useCamera
                  ? 'bg-cyan-500 text-zinc-950 border-cyan-400 font-bold'
                  : 'bg-[#111114]/90 text-zinc-300 border-white/10 hover:border-cyan-500/40 hover:bg-[#16161A]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{useCamera ? 'LIVE CAMERA AR' : 'ENABLE CAMERA'}</span>
            </button>

            {/* AI Sommelier Quick Button */}
            <button
              id="ar-ai-sommelier-btn"
              onClick={() => onOpenAISommelier(menuItem)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500/20 to-teal-500/20 text-cyan-300 hover:bg-cyan-500/30 shadow-lg shadow-cyan-500/10 border border-cyan-500/40 transition-all"
            >
              <Bot className="w-3.5 h-3.5 text-cyan-400" />
              <span>AI Sommelier</span>
            </button>
          </div>
        </div>

        {/* Center 3D Food Model Scene */}
        <div className="relative flex-1 w-full h-full">
          <ThreeFoodScene
            menuItem={menuItem}
            lightingMode={lightingMode}
            lightIntensity={lightIntensity}
            showSteam={showSteam}
            showHotspots={showHotspots}
            activeAddons={activeAddonNames}
            portionScale={portionScale}
            isARCameraActive={useCamera}
            onSelectHotspot={(ing) => {
              setSelectedIngredient(ing);
              setActiveTab('story');
            }}
          />
        </div>

        {/* Bottom Floating Lighting & Scene Controls */}
        <div className="relative z-20 p-4 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/80 to-transparent flex flex-wrap items-center justify-between gap-3">
          
          {/* Lighting Mode Selector */}
          <div className="flex items-center gap-1.5 bg-[#111114]/90 p-1 rounded-xl border border-white/10 backdrop-blur-md">
            <span className="text-[11px] font-mono font-medium text-zinc-400 px-2 flex items-center gap-1">
              <Sun className="w-3 h-3 text-cyan-400" /> Light:
            </span>
            {(['warm-bistro', 'candlelight', 'golden-hour', 'studio-spotlight', 'daylight'] as LightingMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setLightingMode(mode)}
                className={`px-2.5 py-1 text-xs rounded-lg capitalize transition-all ${
                  lightingMode === mode
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 font-bold shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {mode.replace('-', ' ')}
              </button>
            ))}
          </div>

          {/* Quick Scene Toggles (Steam, Hotspots, Light Brightness) */}
          <div className="flex items-center gap-2">
            {/* Steam toggle */}
            <button
              onClick={() => setShowSteam(!showSteam)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-mono font-medium border backdrop-blur-md transition-colors ${
                showSteam
                  ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                  : 'bg-[#111114]/90 border-white/10 text-zinc-400'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>STEAM</span>
            </button>

            {/* Hotspots toggle */}
            <button
              onClick={() => setShowHotspots(!showHotspots)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-mono font-medium border backdrop-blur-md transition-colors ${
                showHotspots
                  ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                  : 'bg-[#111114]/90 border-white/10 text-zinc-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>PINS</span>
            </button>

            {/* Backdrop preset when camera off */}
            {!useCamera && (
              <select
                value={tableBackground}
                onChange={(e) => setTableBackground(e.target.value as any)}
                className="bg-[#111114]/90 border border-white/10 text-zinc-300 text-xs rounded-xl px-2.5 py-1.5 backdrop-blur-md focus:outline-none focus:border-cyan-500 font-mono"
              >
                <option value="walnut">Walnut Wood Table</option>
                <option value="marble">White Marble Table</option>
                <option value="candlelit">Candlelit Velvet</option>
                <option value="slate">Dark Slate Table</option>
              </select>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT / BOTTOM: Interactive Nutrition, Customization & Order Console */}
      <div className="w-full md:w-[460px] lg:w-[500px] h-[45vh] md:h-full bg-[#111114] border-t md:border-t-0 md:border-l border-white/10 flex flex-col z-30 shadow-2xl backdrop-blur-2xl">
        
        {/* Navigation Tabs */}
        <div className="flex border-b border-white/10 px-4 pt-3 bg-[#0A0A0B]/60">
          <button
            onClick={() => setActiveTab('nutrition')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'nutrition'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Nutrition & Macros</span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'custom'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Portion & Add-ons</span>
          </button>

          <button
            onClick={() => setActiveTab('pairing')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'pairing'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Wine className="w-3.5 h-3.5" />
            <span>Pairing</span>
          </button>

          <button
            onClick={() => setActiveTab('story')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'story'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Provenance</span>
          </button>
        </div>

        {/* Tab Content Body (Scrollable) */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          
          {/* TAB 1: Nutrition & Macros HUD */}
          {activeTab === 'nutrition' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              {/* Calorie & Macro Summary Card */}
              <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-zinc-400 uppercase tracking-wider font-mono font-semibold">
                    Dynamic Caloric Yield
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-cyan-400 font-mono">{totalCalories}</span>
                    <span className="text-xs text-zinc-400">kcal ({portion} portion)</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[11px] font-mono border border-cyan-500/20">
                      GI: {menuItem.nutrition.glycemicIndex}
                    </span>
                    {menuItem.dietary.map((d) => (
                      <span key={d} className="px-2 py-0.5 rounded bg-[#16161A] text-zinc-300 text-[11px] font-mono border border-white/10">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Macro Distribution Rings */}
                <div className="flex items-center gap-2.5 text-center">
                  <div className="p-2 px-3 rounded-lg bg-[#16161A] border border-white/10">
                    <div className="text-cyan-400 font-bold text-sm font-mono">
                      {Math.round(menuItem.nutrition.proteinG * portionMultiplier)}g
                    </div>
                    <div className="text-[10px] text-zinc-400 uppercase font-mono">Prot</div>
                  </div>
                  <div className="p-2 px-3 rounded-lg bg-[#16161A] border border-white/10">
                    <div className="text-teal-400 font-bold text-sm font-mono">
                      {Math.round(menuItem.nutrition.carbsG * portionMultiplier)}g
                    </div>
                    <div className="text-[10px] text-zinc-400 uppercase font-mono">Carb</div>
                  </div>
                  <div className="p-2 px-3 rounded-lg bg-[#16161A] border border-white/10">
                    <div className="text-amber-400 font-bold text-sm font-mono">
                      {Math.round(menuItem.nutrition.fatG * portionMultiplier)}g
                    </div>
                    <div className="text-[10px] text-zinc-400 uppercase font-mono">Fat</div>
                  </div>
                </div>
              </div>

              {/* Allergen Warning Banner */}
              {menuItem.allergens.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="text-amber-300 font-semibold font-mono">ALLERGEN NOTICE: </span>
                    <span className="text-zinc-300">
                      Contains {menuItem.allergens.join(', ')}. Kitchen can modify upon request.
                    </span>
                  </div>
                </div>
              )}

              {/* Micronutrients Spotlight */}
              <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5 font-mono">
                  Key Micronutrients & Health Biomarkers
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {menuItem.nutrition.keyMicronutrients.map((micro) => (
                    <div key={micro} className="flex items-center gap-2 p-2 rounded-lg bg-[#16161A] text-xs text-zinc-200 border border-white/5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      <span className="font-mono text-xs">{micro}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chef Taste & Preparation Notes */}
              <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/10 text-xs text-zinc-300 leading-relaxed">
                <span className="text-cyan-400 font-medium font-mono">CHEF NOTE: </span>
                {menuItem.chefNotes}
              </div>
            </div>
          )}

          {/* TAB 2: Portion & 3D Customization */}
          {activeTab === 'custom' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              {/* Portion Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 font-mono">
                  Select Serving Size
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'tasting', label: "Chef's Tasting", sub: 'Light (-20%)', mult: 0.8 },
                    { id: 'regular', label: 'Standard Entrée', sub: 'Chef Recommended', mult: 1.0 },
                    { id: 'double', label: 'Feast Portion', sub: 'Generous (+70%)', mult: 1.7 },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPortion(p.id as any)}
                      className={`p-3 rounded-xl text-left border transition-all ${
                        portion === p.id
                          ? 'bg-cyan-500/15 border-cyan-500 text-cyan-200'
                          : 'bg-[#0A0A0B] border-white/10 text-zinc-400 hover:border-cyan-500/30'
                      }`}
                    >
                      <div className="font-bold text-xs text-white">{p.label}</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">{p.sub}</div>
                      <div className="text-xs font-mono font-semibold text-cyan-400 mt-1">
                        ${(menuItem.price * p.mult).toFixed(2)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Customization Option Groups */}
              {menuItem.customizationOptions.map((group) => (
                <div key={group.id} className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{group.name}</span>
                    {group.required && (
                      <span className="text-[10px] text-cyan-400 font-mono font-medium">REQUIRED</span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {group.options.map((opt) => {
                      const isRadio = group.type === 'radio';
                      const isChecked = isRadio
                        ? selectedOptions[group.id] === opt.name
                        : Array.isArray(selectedOptions[group.id]) &&
                          (selectedOptions[group.id] as string[]).includes(opt.name);

                      return (
                        <button
                          key={opt.name}
                          type="button"
                          onClick={() => {
                            if (isRadio) {
                              setSelectedOptions({ ...selectedOptions, [group.id]: opt.name });
                            } else {
                              const current = (selectedOptions[group.id] as string[]) || [];
                              const updated = current.includes(opt.name)
                                ? current.filter(x => x !== opt.name)
                                : [...current, opt.name];
                              setSelectedOptions({ ...selectedOptions, [group.id]: updated });
                            }
                          }}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs border transition-all ${
                            isChecked
                              ? 'bg-cyan-500/10 border-cyan-500/60 text-white'
                              : 'bg-[#16161A] border-white/10 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-${isRadio ? 'full' : 'md'} flex items-center justify-center border ${
                              isChecked ? 'border-cyan-400 bg-cyan-400 text-zinc-950' : 'border-zinc-700'
                            }`}>
                              {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>
                            <span>{opt.name}</span>
                          </div>

                          <div className="text-right font-mono">
                            {opt.priceDelta > 0 && (
                              <span className="text-cyan-400 font-semibold">+${opt.priceDelta.toFixed(2)}</span>
                            )}
                            {opt.caloriesDelta !== 0 && (
                              <span className="text-zinc-500 text-[10px] ml-1.5">
                                ({opt.caloriesDelta > 0 ? '+' : ''}{opt.caloriesDelta} kcal)
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: Sommelier Wine & Pairing */}
          {activeTab === 'pairing' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wine className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold font-mono uppercase tracking-wider text-cyan-400">
                      Master Sommelier Selection
                    </span>
                  </div>
                  <span className="text-sm font-mono font-bold text-white">
                    ${menuItem.winePairing.pricePerGlass.toFixed(2)} / glass
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">{menuItem.winePairing.name}</h3>
                <div className="text-xs text-cyan-300 font-mono font-medium">
                  {menuItem.winePairing.type} {menuItem.winePairing.year && `• ${menuItem.winePairing.year}`}
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed bg-[#16161A] p-3 rounded-xl border border-white/10">
                  "{menuItem.winePairing.tastingNotes}"
                </p>

                <button
                  type="button"
                  onClick={() => {
                    alert(`Added 1 glass of ${menuItem.winePairing.name} ($${menuItem.winePairing.pricePerGlass}) to your table order.`);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#16161A] hover:bg-zinc-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Wine className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Add Paired Glass to Order (${menuItem.winePairing.pricePerGlass.toFixed(2)})</span>
                </button>
              </div>

              {/* Ask Sommelier Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/30 to-[#0A0A0B] border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Want custom bottle pairings?</div>
                  <div className="text-[11px] text-zinc-400">Ask our AI Sommelier powered by Gemini</div>
                </div>
                <button
                  onClick={() => onOpenAISommelier(menuItem)}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 font-bold text-xs hover:from-cyan-400 hover:to-teal-300 transition-colors"
                >
                  Start AI Sommelier
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: Ingredient Provenance & Story */}
          {activeTab === 'story' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-xs text-zinc-400 font-mono">
                Select from below or tap 3D pins to inspect source farms and provenance:
              </div>

              <div className="space-y-2.5">
                {menuItem.ingredients.map((ing, idx) => (
                  <div
                    key={ing.name}
                    onClick={() => setSelectedIngredient(ing)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      selectedIngredient?.name === ing.name
                        ? 'bg-cyan-500/10 border-cyan-500 text-white'
                        : 'bg-[#0A0A0B] border-white/10 text-zinc-300 hover:border-cyan-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-cyan-400 text-zinc-950 font-bold text-xs flex items-center justify-center font-mono">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-white">{ing.name}</h4>
                      </div>
                      <span className="text-[11px] font-mono text-cyan-400">{ing.origin}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2 leading-relaxed pl-7">
                      {ing.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Sticky Action Footer */}
        <div className="p-4 border-t border-white/10 bg-[#0A0A0B] flex items-center justify-between gap-3">
          
          {/* Quantity Stepper */}
          <div className="flex items-center bg-[#16161A] border border-white/10 rounded-xl p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center text-xs font-mono font-bold text-white">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add to Table Order Button */}
          <button
            id="ar-add-to-order-btn"
            onClick={handleAddToCartClick}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
              isAddedSuccess
                ? 'bg-emerald-400 text-zinc-950 font-mono'
                : 'bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 shadow-cyan-500/20 font-bold'
            }`}
          >
            {isAddedSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>ADDED TO TABLE ORDER!</span>
              </>
            ) : (
              <>
                <span>Add to Table Order</span>
                <span>•</span>
                <span className="font-mono text-sm">${totalItemPrice.toFixed(2)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
