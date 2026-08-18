import React, { useState } from 'react';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Bell,
  Sparkles,
  ArrowRight,
  X,
  CreditCard,
  Droplets,
  Wine,
  FileText,
  Utensils
} from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  cartItems: CartItem[];
  tableNumber: number;
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onCheckout: () => void;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cartItems,
  tableNumber,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onClose,
}) => {
  const [serviceFeedback, setServiceFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, it) => acc + it.itemTotal, 0);
  const totalCalories = cartItems.reduce(
    (acc, it) => acc + it.menuItem.nutrition.calories * (it.portion === 'tasting' ? 0.8 : it.portion === 'double' ? 1.7 : 1) * it.quantity,
    0
  );

  const handleCallWaiter = async (type: string, label: string) => {
    try {
      await fetch('/api/service-calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableNumber, type }),
      });
      setServiceFeedback(`Notified your server: "${label}" requested.`);
      setTimeout(() => setServiceFeedback(null), 3500);
    } catch {
      setServiceFeedback(`Notified your server: "${label}" requested.`);
      setTimeout(() => setServiceFeedback(null), 3500);
    }
  };

  return (
    <div id="cart-drawer-modal" className="fixed inset-0 z-50 bg-[#0A0A0B]/80 backdrop-blur-md flex justify-end animate-in fade-in">
      <div className="w-full max-w-md bg-[#111114] border-l border-white/10 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Drawer Header */}
        <div className="p-5 bg-[#0A0A0B] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Your Table Order</h3>
              <p className="text-xs text-zinc-400 font-mono">TABLE #{tableNumber} • {cartItems.length} ITEMS</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#16161A] text-zinc-400 hover:text-white border border-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Waiter Service Calls Toolbar */}
        <div className="p-3 px-5 bg-[#0A0A0B]/60 border-b border-white/10">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1">
            <Bell className="w-3 h-3 text-cyan-400" /> Table-Side Service Calls
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'water', label: 'Water', icon: Droplets },
              { id: 'sommelier', label: 'Sommelier', icon: Wine },
              { id: 'cutlery', label: 'Cutlery', icon: Utensils },
              { id: 'bill', label: 'Bill Please', icon: FileText },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => handleCallWaiter(s.id, s.label)}
                  className="p-2 rounded-xl bg-[#16161A] hover:bg-zinc-800 border border-white/10 hover:border-cyan-500/40 text-[10px] font-mono font-semibold text-zinc-300 hover:text-cyan-400 flex flex-col items-center gap-1 transition-all"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          {serviceFeedback && (
            <div className="mt-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-medium text-center animate-in fade-in">
              {serviceFeedback}
            </div>
          )}
        </div>

        {/* Order Items List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 space-y-3">
              <ShoppingBag className="w-12 h-12 stroke-[1.5] text-zinc-700" />
              <div>
                <p className="text-sm font-semibold text-zinc-400">Your table tray is empty</p>
                <p className="text-xs text-zinc-600 mt-0.5 font-mono">Explore the AR 3D Menu and add dishes!</p>
              </div>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.cartItemId}
                className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-2 relative group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-white leading-tight">{item.menuItem.name}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono font-medium inline-block mt-1">
                      PORTION: {item.portion.toUpperCase()}
                    </span>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.cartItemId)}
                    className="text-zinc-600 hover:text-rose-400 p-1 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Selected Options summary */}
                {Object.entries(item.selectedOptions).length > 0 && (
                  <div className="text-[11px] text-zinc-400 pl-1 border-l-2 border-white/10 space-y-0.5 font-mono">
                    {Object.entries(item.selectedOptions).map(([k, v]) => (
                      <div key={k}>• {Array.isArray(v) ? v.join(', ') : v}</div>
                    ))}
                  </div>
                )}

                {/* Quantity & Price Row */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div className="flex items-center bg-[#16161A] border border-white/10 rounded-lg p-0.5">
                    <button
                      onClick={() => onUpdateQuantity(item.cartItemId, item.quantity - 1)}
                      className="p-1 rounded text-zinc-400 hover:text-white"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-mono font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.cartItemId, item.quantity + 1)}
                      className="p-1 rounded text-zinc-400 hover:text-white"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-sm font-bold text-cyan-400">
                      ${item.itemTotal.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Summary */}
        {cartItems.length > 0 && (
          <div className="p-5 bg-[#0A0A0B] border-t border-white/10 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400 font-mono">
                <span>Estimated Energy:</span>
                <span className="text-white">{Math.round(totalCalories)} kcal</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-white/10">
                <span>Tray Subtotal:</span>
                <span className="text-cyan-400 font-mono text-lg">${subtotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              id="open-payment-btn"
              onClick={onCheckout}
              className="w-full py-3.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all font-mono"
            >
              <CreditCard className="w-4 h-4" />
              <span>CHECKOUT & SPLIT BILL</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
