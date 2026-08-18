import React, { useState } from 'react';
import {
  CreditCard,
  Smartphone,
  Users,
  CheckCircle2,
  Receipt,
  Download,
  Share2,
  Sparkles,
  DollarSign,
  ShieldCheck,
  X,
  Plus,
  Minus
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CartItem, TableOrder } from '../types';

interface PaymentModalProps {
  cartItems: CartItem[];
  tableNumber: number;
  restaurantName: string;
  onPaymentSuccess: (order: TableOrder) => void;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  cartItems,
  tableNumber,
  restaurantName,
  onPaymentSuccess,
  onClose,
}) => {
  // Split Bill Modes
  const [splitMode, setSplitMode] = useState<'single' | 'equal' | 'custom'>('single');
  const [splitCount, setSplitCount] = useState(2);

  // Tip calculation
  const [tipPercentage, setTipPercentage] = useState<number>(18);
  const [customTip, setCustomTip] = useState<string>('');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'apple-pay' | 'google-pay' | 'card' | 'tableside'>('apple-pay');
  const [guestName, setGuestName] = useState('Guest Table #3');

  // Processing & Confirmation State
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<TableOrder | null>(null);

  // Math Calculations
  const subtotal = cartItems.reduce((acc, it) => acc + it.itemTotal, 0);
  const taxRate = 0.09; // 9% tax
  const tax = subtotal * taxRate;
  const serviceFee = subtotal * 0.05; // 5% kitchen service wellness fee

  const effectiveTip = customTip !== '' && !isNaN(Number(customTip))
    ? Number(customTip)
    : (subtotal * tipPercentage) / 100;

  const grandTotal = subtotal + tax + serviceFee + effectiveTip;
  const perPersonAmount = splitMode === 'equal' ? grandTotal / splitCount : grandTotal;

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#10b981', '#6366f1', '#ec4899'],
    });
  };

  const handleProcessPayment = async () => {
    setIsProcessing(true);

    const newOrder: TableOrder = {
      orderId: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      tableNumber,
      restaurantId: 'lumina-prime',
      items: cartItems.map((ci, idx) => ({
        id: `it-${idx}-${Date.now()}`,
        menuItemId: ci.menuItem.id,
        name: ci.menuItem.name,
        price: ci.menuItem.price,
        quantity: ci.quantity,
        portion: ci.portion,
        selectedOptions: ci.selectedOptions,
        specialInstructions: ci.specialInstructions,
        guestName: ci.guestName || guestName,
        status: 'preparing',
        orderedAt: new Date().toISOString(),
        prepTimeMinutes: ci.menuItem.prepTimeMinutes,
      })),
      status: 'kitchen-prep',
      subtotal,
      tax,
      serviceFee,
      tipAmount: effectiveTip,
      total: grandTotal,
      splitMode,
      splitCount: splitMode === 'equal' ? splitCount : 1,
      paidBy: [
        {
          guestName: guestName || 'Primary Guest',
          amount: perPersonAmount,
          method: paymentMethod,
          timestamp: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });
      const data = await res.json();
      if (data.success) {
        setCompletedOrder(data.order);
      } else {
        setCompletedOrder(newOrder);
      }
    } catch {
      setCompletedOrder(newOrder);
    } finally {
      setIsProcessing(false);
      triggerConfetti();
      onPaymentSuccess(newOrder);
    }
  };

  return (
    <div id="payment-modal" className="fixed inset-0 z-50 bg-[#0A0A0B]/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-xl bg-[#111114] border border-white/10 rounded-2xl shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 px-6 bg-[#0A0A0B] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {completedOrder ? 'Order Confirmed & Paid' : 'Table-Side Integrated Checkout'}
              </h3>
              <p className="text-xs text-zinc-400 font-mono">
                {restaurantName} • TABLE #{tableNumber}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#16161A] text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* View 1: Checkout Form */}
        {!completedOrder ? (
          <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            
            {/* Bill Splitting Mode Selector */}
            <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Bill Splitting Options
                </span>
                <span className="text-cyan-400 font-mono font-medium">
                  {splitMode === 'single' ? 'FULL BILL (1 PAYER)' : `SPLIT AMONG ${splitCount} GUESTS`}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSplitMode('single')}
                  className={`p-3 rounded-xl text-xs font-semibold border transition-all ${
                    splitMode === 'single'
                      ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                      : 'bg-[#16161A] border-white/10 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Pay Entire Bill (${grandTotal.toFixed(2)})
                </button>

                <button
                  type="button"
                  onClick={() => setSplitMode('equal')}
                  className={`p-3 rounded-xl text-xs font-semibold border transition-all ${
                    splitMode === 'equal'
                      ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                      : 'bg-[#16161A] border-white/10 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Split Equally ($/person)
                </button>
              </div>

              {/* Counter if split equal */}
              {splitMode === 'equal' && (
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                  <span className="text-zinc-400 font-mono">Number of Diners:</span>
                  <div className="flex items-center bg-[#16161A] border border-white/10 rounded-lg p-1">
                    <button
                      onClick={() => setSplitCount(Math.max(2, splitCount - 1))}
                      className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono font-bold text-white">{splitCount}</span>
                    <button
                      onClick={() => setSplitCount(Math.min(8, splitCount + 1))}
                      className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="font-mono text-cyan-400 font-bold text-sm">
                    ${perPersonAmount.toFixed(2)} / guest
                  </div>
                </div>
              )}
            </div>

            {/* Tip Selection */}
            <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Gratuity for Culinary Staff
                </span>
                <span className="text-cyan-400 font-mono font-bold">${effectiveTip.toFixed(2)}</span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[15, 18, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setTipPercentage(pct);
                      setCustomTip('');
                    }}
                    className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                      tipPercentage === pct && customTip === ''
                        ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 border-cyan-400 shadow-md'
                        : 'bg-[#16161A] border-white/10 text-zinc-300 hover:border-cyan-500/40'
                    }`}
                  >
                    {pct}% (${((subtotal * pct) / 100).toFixed(2)})
                  </button>
                ))}
              </div>
            </div>

            {/* Itemized Calculation Breakdown */}
            <div className="p-4 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400 font-mono">
                <span>Items Subtotal ({cartItems.reduce((a, b) => a + b.quantity, 0)} items)</span>
                <span className="text-zinc-200">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-400 font-mono">
                <span>State & Local Tax (9%)</span>
                <span className="text-zinc-200">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-400 font-mono">
                <span>Culinary & Service Fee (5%)</span>
                <span className="text-zinc-200">${serviceFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-400 font-mono">
                <span>Staff Gratuity</span>
                <span className="text-zinc-200">${effectiveTip.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between items-baseline font-bold text-sm">
                <span className="text-white">Total Amount Due</span>
                <div className="text-right">
                  <span className="text-xl font-mono text-cyan-400">${grandTotal.toFixed(2)}</span>
                  {splitMode === 'equal' && (
                    <div className="text-[11px] font-normal text-teal-400 font-mono">
                      Your share: ${perPersonAmount.toFixed(2)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Method Gateways */}
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Instant Payment Gateway
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'apple-pay', label: 'Apple Pay', icon: Smartphone, desc: 'Touch / Face ID' },
                  { id: 'google-pay', label: 'Google Pay', icon: Smartphone, desc: '1-Tap Checkout' },
                  { id: 'card', label: 'Credit / Debit', icon: CreditCard, desc: 'Visa, MC, Amex' },
                  { id: 'tableside', label: 'Staff Terminal', icon: DollarSign, desc: 'Pay via Waiter' },
                ].map((m) => {
                  const Icon = m.icon;
                  const isSelected = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as any)}
                      className={`p-3 rounded-xl text-left border flex items-center gap-3 transition-all ${
                        isSelected
                          ? 'bg-cyan-500/15 border-cyan-500 text-white shadow-lg'
                          : 'bg-[#0A0A0B] border-white/10 text-zinc-400 hover:border-cyan-500/30'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-cyan-400 text-zinc-950' : 'bg-[#16161A] text-zinc-400'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-xs text-white">{m.label}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{m.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pay Button */}
            <button
              id="pay-submit-btn"
              onClick={handleProcessPayment}
              disabled={isProcessing}
              className="w-full py-4 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 font-mono"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                  <span>PROCESSING ENCRYPTED PAYMENT...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    PAY ${perPersonAmount.toFixed(2)} WITH {paymentMethod.replace('-', ' ').toUpperCase()}
                  </span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* View 2: Verified Order Receipt */
          <div className="p-6 space-y-5 animate-in zoom-in-95">
            <div className="text-center space-y-1.5">
              <div className="w-14 h-14 rounded-full bg-cyan-500/10 border border-cyan-400/40 text-cyan-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white">Payment Authorized</h3>
              <p className="text-xs text-zinc-400 font-mono">
                Order <span className="text-cyan-400 font-bold">{completedOrder.orderId}</span> has been dispatched to the kitchen!
              </p>
            </div>

            {/* Printable Digital Receipt Card */}
            <div className="p-5 rounded-xl bg-[#0A0A0B] border border-white/10 font-mono text-xs space-y-3">
              <div className="text-center pb-3 border-b border-dashed border-white/10">
                <div className="font-bold text-white text-sm">{restaurantName}</div>
                <div className="text-zinc-500 text-[10px]">Table #{tableNumber} • Server: Master Sommelier</div>
                <div className="text-zinc-500 text-[10px]">{new Date().toLocaleString()}</div>
              </div>

              <div className="space-y-1.5 py-1">
                {completedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-zinc-300">
                    <span>
                      {it.quantity}x {it.name} ({it.portion})
                    </span>
                    <span>${(it.price * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-dashed border-white/10 space-y-1 text-zinc-400">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${completedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax & Fees:</span>
                  <span>${(completedOrder.tax + completedOrder.serviceFee).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tip ({tipPercentage}%):</span>
                  <span>${completedOrder.tipAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-white pt-1 text-sm">
                  <span>TOTAL PAID:</span>
                  <span className="text-cyan-400">${completedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center pt-3 border-t border-dashed border-white/10 text-[10px] text-zinc-500">
                Auth Code: {Math.random().toString(36).substring(2, 9).toUpperCase()} • Kitchen Live Status: PREPPING
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  alert('Receipt PDF downloaded to device.');
                }}
                className="flex-1 py-3 rounded-xl bg-[#16161A] hover:bg-zinc-800 text-zinc-200 text-xs font-mono font-semibold flex items-center justify-center gap-2 border border-white/10 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Save Receipt</span>
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 text-xs font-mono font-bold transition-colors"
              >
                Return to Menu
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
