import React, { useState, useEffect } from 'react';
import {
  ChefHat,
  LayoutGrid,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Bell,
  RefreshCw,
  Package,
  Layers,
  X,
  Plus,
  Minus,
  Check
} from 'lucide-react';
import { TableOrder, RestaurantInfo, ServiceCall, MenuItem } from '../types';

interface RestaurantOperationsProps {
  restaurant: RestaurantInfo;
  menuItems: MenuItem[];
  onClose: () => void;
}

export const RestaurantOperations: React.FC<RestaurantOperationsProps> = ({
  restaurant,
  menuItems,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'kds' | 'tables' | 'inventory' | 'service'>('kds');
  const [orders, setOrders] = useState<TableOrder[]>([]);
  const [serviceCalls, setServiceCalls] = useState<ServiceCall[]>([]);
  const [inventoryState, setInventoryState] = useState<Record<string, { inStock: boolean; stockQuantity: number }>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Fetch real-time synchronized data
  const fetchData = async () => {
    try {
      const [ordRes, callRes, invRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/service-calls'),
        fetch('/api/inventory'),
      ]);
      const ordData = await ordRes.json();
      const callData = await callRes.json();
      const invData = await invRes.json();

      if (ordData.success) setOrders(ordData.orders);
      if (callData.success) setServiceCalls(callData.calls);
      if (invData.success) setInventoryState(invData.inventory);
    } catch (err) {
      console.warn('Sync polling fallback:', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000); // 4-second real-time poll
    return () => clearInterval(interval);
  }, []);

  const handleUpdateOrderStatus = async (orderId: string, newStatus: TableOrder['status']) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      setOrders(orders.map((o) => (o.orderId === orderId ? { ...o, status: newStatus } : o)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveServiceCall = async (id: string) => {
    try {
      await fetch(`/api/service-calls/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved' }),
      });
      setServiceCalls(serviceCalls.map((c) => (c.id === id ? { ...c, status: 'resolved' } : c)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleInventory = async (itemId: string, currentInStock: boolean, currentQty: number) => {
    const nextInStock = !currentInStock;
    const nextQty = nextInStock ? Math.max(5, currentQty) : 0;
    try {
      await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menuItemId: itemId, inStock: nextInStock, stockQuantity: nextQty }),
      });
      setInventoryState({
        ...inventoryState,
        [itemId]: { inStock: nextInStock, stockQuantity: nextQty },
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="restaurant-operations-modal" className="fixed inset-0 z-50 bg-[#0A0A0B]/90 backdrop-blur-xl flex flex-col overflow-hidden animate-in fade-in">
      
      {/* Top Operations Header */}
      <div className="p-4 px-6 bg-[#0A0A0B] border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <ChefHat className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">
                Operations & POS Sync Command Center
              </h2>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-[11px] text-cyan-400 font-mono font-bold">LIVE SYNC</span>
            </div>
            <p className="text-xs text-zinc-400 font-mono">{restaurant.name} • Kitchen & Staff Terminal</p>
          </div>
        </div>

        {/* Action Tabs & Close */}
        <div className="flex items-center gap-2">
          <div className="flex bg-[#111114] p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('kds')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'kds'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>KDS</span>
              {orders.filter((o) => o.status === 'kitchen-prep' || o.status === 'placed').length > 0 && (
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold font-mono">
                  {orders.filter((o) => o.status === 'kitchen-prep' || o.status === 'placed').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('tables')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'tables'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Floor Plan</span>
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'inventory'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>86 Controls</span>
            </button>

            <button
              onClick={() => setActiveTab('service')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'service'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Waiter Calls</span>
              {serviceCalls.filter((c) => c.status === 'pending').length > 0 && (
                <span className="w-4 h-4 rounded-full bg-cyan-400 text-zinc-950 text-[10px] flex items-center justify-center font-bold font-mono">
                  {serviceCalls.filter((c) => c.status === 'pending').length}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#16161A] text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Operations Body */}
      <div className="flex-1 p-6 overflow-y-auto bg-[#0A0A0B]">
        
        {/* TAB 1: Kitchen Display System (KDS) */}
        {activeTab === 'kds' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-zinc-400 font-mono">
                ACTIVE TABLE TICKETS • SYNCED IN REAL-TIME FROM AR MENUS
              </div>
              <button
                onClick={fetchData}
                className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-mono font-medium"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Tickets
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders.map((order) => {
                const isPrep = order.status === 'kitchen-prep' || order.status === 'placed';
                const isReady = order.status === 'ready';

                return (
                  <div
                    key={order.orderId}
                    className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                      isPrep
                        ? 'bg-[#111114] border-cyan-500/40 shadow-xl'
                        : isReady
                        ? 'bg-[#111114]/80 border-emerald-500/40'
                        : 'bg-[#111114]/40 border-white/10 opacity-70'
                    }`}
                  >
                    <div>
                      {/* Ticket Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-white/10">
                        <div>
                          <span className="text-lg font-black text-white font-mono">Table #{order.tableNumber}</span>
                          <span className="text-xs font-mono text-cyan-400 ml-2 font-bold">{order.orderId}</span>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                            isPrep
                              ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                              : isReady
                              ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                              : 'bg-[#16161A] text-zinc-400'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      {/* Items List */}
                      <div className="py-3 space-y-2">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-[#0A0A0B] border border-white/10 text-xs">
                            <div className="flex justify-between font-bold text-white">
                              <span>
                                {it.quantity}x {it.name}
                              </span>
                              <span className="text-zinc-400 font-mono text-[11px]">{it.prepTimeMinutes}m prep</span>
                            </div>
                            <div className="text-[11px] text-cyan-300 mt-0.5 font-mono">PORTION: {it.portion.toUpperCase()}</div>
                            {Object.entries(it.selectedOptions || {}).map(([k, v]) => (
                              <div key={k} className="text-[11px] text-zinc-400 font-mono">
                                • {Array.isArray(v) ? v.join(', ') : v}
                              </div>
                            ))}
                            {it.specialInstructions && (
                              <div className="text-[11px] text-rose-400 mt-1 font-mono font-medium">
                                Note: {it.specialInstructions}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Workflow Controls */}
                    <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                      {isPrep && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.orderId, 'ready')}
                          className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 font-mono font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>MARK PLATED & READY</span>
                        </button>
                      )}
                      {isReady && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.orderId, 'served')}
                          className="flex-1 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-zinc-950 font-mono font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>MARK SERVED TO TABLE</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Floor Plan & Tables */}
        {activeTab === 'tables' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span>INTERACTIVE DINING ROOM FLOOR PLAN</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Available</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Occupied</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-teal-400" /> Reserved</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {restaurant.tables.map((tbl) => {
                const isOcc = tbl.status === 'occupied';
                const isRes = tbl.status === 'reserved';

                return (
                  <div
                    key={tbl.id}
                    className={`p-4 rounded-xl border transition-all text-center ${
                      isOcc
                        ? 'bg-cyan-950/20 border-cyan-500/40 text-cyan-200'
                        : isRes
                        ? 'bg-teal-950/20 border-teal-500/40 text-teal-200'
                        : 'bg-[#111114] border-white/10 text-zinc-300'
                    }`}
                  >
                    <div className="font-mono text-2xl font-black text-white">Table {tbl.number}</div>
                    <div className="text-[11px] text-zinc-400 mt-1 font-mono">{tbl.section}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{tbl.capacity} Seats</div>
                    <div className="mt-2.5 pt-2 border-t border-white/10 text-xs font-mono font-bold uppercase">
                      {tbl.status}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Inventory & 86 Controls */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="text-xs text-zinc-400 font-mono">
              LIVE DISH 86 SWITCH: MARKING SOLD OUT IMMEDIATELY SYNCS ALL DINER AR 3D MENUS.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {menuItems.map((item) => {
                const override = inventoryState[item.id];
                const inStock = override ? override.inStock : item.inStock;
                const qty = override ? override.stockQuantity : item.stockQuantity;

                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border flex items-center justify-between ${
                      inStock ? 'bg-[#111114] border-white/10' : 'bg-rose-950/20 border-rose-500/40'
                    }`}
                  >
                    <div>
                      <h4 className="text-sm font-bold text-white">{item.name}</h4>
                      <div className="text-xs text-zinc-400 mt-0.5 font-mono">
                        ${item.price.toFixed(2)} • Remaining: <span className="font-bold text-white">{qty} portions</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleInventory(item.id, inStock, qty)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                        inStock
                          ? 'bg-[#16161A] hover:bg-rose-500/20 text-cyan-400 hover:text-rose-300 border border-cyan-500/30'
                          : 'bg-rose-500 text-white shadow-lg'
                      }`}
                    >
                      {inStock ? 'In Stock (Click to 86)' : '86’d (Sold Out)'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: Service Calls (Waiter Assist) */}
        {activeTab === 'service' && (
          <div className="space-y-4">
            <div className="text-xs text-zinc-400 font-mono">
              DINER ASSISTANCE CALLS REQUESTED FROM TABLE-SIDE AR MENUS
            </div>

            <div className="space-y-2.5">
              {serviceCalls.map((call) => (
                <div
                  key={call.id}
                  className="p-4 rounded-xl bg-[#111114] border border-white/10 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono">Table #{call.tableNumber} Request</h4>
                      <p className="text-xs text-cyan-300 capitalize font-medium font-mono">
                        Request: {call.type.replace('-', ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-zinc-500 font-mono">
                      {new Date(call.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {call.status === 'pending' ? (
                      <button
                        onClick={() => handleResolveServiceCall(call.id)}
                        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 text-xs font-mono font-bold hover:from-cyan-400 hover:to-teal-300 transition-colors"
                      >
                        Acknowledge & Clear
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-400 font-mono font-semibold">Resolved</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
