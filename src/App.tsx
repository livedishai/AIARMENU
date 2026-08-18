import React, { useState, useEffect } from 'react';
import { MENU_ITEMS, RESTAURANTS } from './data/mockMenuData';
import { MenuItem, CartItem, TableOrder, Reservation, RestaurantInfo } from './types';
import { MenuCatalog } from './components/MenuCatalog';
import { ARFoodViewer } from './components/ARFoodViewer';
import { AISommelierModal } from './components/AISommelierModal';
import { CartDrawer } from './components/CartDrawer';
import { PaymentModal } from './components/PaymentModal';
import { ReservationModal } from './components/ReservationModal';
import { RestaurantOperations } from './components/RestaurantOperations';

export default function App() {
  // Core App State
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantInfo>(RESTAURANTS[0]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [tableNumber, setTableNumber] = useState<number>(3);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Modals & View Modes
  const [activeARItem, setActiveARItem] = useState<MenuItem | null>(null);
  const [sommelierModalItem, setSommelierModalItem] = useState<MenuItem | null>(null);
  const [isSommelierOpen, setIsSommelierOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isOperationsOpen, setIsOperationsOpen] = useState(false);

  // Poll live inventory overrides from server
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const res = await fetch('/api/inventory');
        const data = await res.json();
        if (data.success && data.inventory) {
          setMenuItems((prev) =>
            prev.map((item) => {
              const override = data.inventory[item.id];
              if (override) {
                return {
                  ...item,
                  inStock: override.inStock,
                  stockQuantity: override.stockQuantity,
                };
              }
              return item;
            })
          );
        }
      } catch (err) {
        console.warn('Inventory sync error:', err);
      }
    };

    fetchInventory();
    const interval = setInterval(fetchInventory, 5000);
    return () => clearInterval(interval);
  }, []);

  // Cart Management Handlers
  const handleAddToCart = (cartItem: CartItem) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (it) =>
          it.menuItem.id === cartItem.menuItem.id &&
          it.portion === cartItem.portion &&
          JSON.stringify(it.selectedOptions) === JSON.stringify(cartItem.selectedOptions)
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + cartItem.quantity;
        const unitPrice = updated[existingIdx].itemTotal / updated[existingIdx].quantity;
        updated[existingIdx].quantity = newQty;
        updated[existingIdx].itemTotal = unitPrice * newQty;
        return updated;
      }
      return [...prev, cartItem];
    });
  };

  const handleQuickAddToCart = (item: MenuItem) => {
    const newCartItem: CartItem = {
      cartItemId: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      menuItem: item,
      quantity: 1,
      portion: 'regular',
      selectedOptions: {},
      itemTotal: item.price,
    };
    handleAddToCart(newCartItem);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(cartItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((it) => {
        if (it.cartItemId === cartItemId) {
          const unitPrice = it.itemTotal / it.quantity;
          return {
            ...it,
            quantity: newQty,
            itemTotal: unitPrice * newQty,
          };
        }
        return it;
      })
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((it) => it.cartItemId !== cartItemId));
  };

  const handleOpenAISommelier = (item?: MenuItem) => {
    setSommelierModalItem(item || null);
    setIsSommelierOpen(true);
  };

  const handlePaymentSuccess = (order: TableOrder) => {
    // Clear cart once order is dispatched & paid
    setCartItems([]);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] font-sans text-zinc-100 antialiased selection:bg-cyan-500 selection:text-zinc-950">
      
      {/* 1. Main Menu Catalog View */}
      <MenuCatalog
        restaurant={selectedRestaurant}
        menuItems={menuItems}
        cartCount={cartItems.reduce((acc, it) => acc + it.quantity, 0)}
        tableNumber={tableNumber}
        onChangeTableNumber={setTableNumber}
        onOpenARViewer={(item) => setActiveARItem(item)}
        onQuickAddToCart={handleQuickAddToCart}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenReservations={() => setIsReservationOpen(true)}
        onOpenOperations={() => setIsOperationsOpen(true)}
        onOpenAISommelier={handleOpenAISommelier}
      />

      {/* 2. Real-Time 3D AR Food Viewer Modal */}
      {activeARItem && (
        <ARFoodViewer
          menuItem={activeARItem}
          onAddToCart={handleAddToCart}
          onOpenAISommelier={(item) => {
            setSommelierModalItem(item);
            setIsSommelierOpen(true);
          }}
          onClose={() => setActiveARItem(null)}
        />
      )}

      {/* 3. Gemini 3.7 AI Master Sommelier & Dietary Advisor */}
      {isSommelierOpen && (
        <AISommelierModal
          menuItem={sommelierModalItem}
          onClose={() => setIsSommelierOpen(false)}
        />
      )}

      {/* 4. Table Order Cart Tray Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        cartItems={cartItems}
        tableNumber={tableNumber}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsPaymentOpen(true);
        }}
        onClose={() => setIsCartOpen(false)}
      />

      {/* 5. Integrated Table-Side Payment Gateway & Bill Splitter */}
      {isPaymentOpen && (
        <PaymentModal
          cartItems={cartItems}
          tableNumber={tableNumber}
          restaurantName={selectedRestaurant.name}
          onPaymentSuccess={handlePaymentSuccess}
          onClose={() => setIsPaymentOpen(false)}
        />
      )}

      {/* 6. Popular Local Restaurant Table Reservation System */}
      {isReservationOpen && (
        <ReservationModal
          restaurants={RESTAURANTS}
          selectedRestaurantId={selectedRestaurant.id}
          onReservationCreated={(res) => {
            console.log('Reservation created:', res);
          }}
          onClose={() => setIsReservationOpen(false)}
        />
      )}

      {/* 7. Real-Time Staff Operations & KDS Sync Terminal */}
      {isOperationsOpen && (
        <RestaurantOperations
          restaurant={selectedRestaurant}
          menuItems={menuItems}
          onClose={() => setIsOperationsOpen(false)}
        />
      )}
    </div>
  );
}
