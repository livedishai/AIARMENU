import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-Memory Shared State (Simulates Real-time Restaurant POS & KDS Database)
let liveOrders: any[] = [
  {
    orderId: 'ORD-1082',
    tableNumber: 3,
    restaurantId: 'lumina-prime',
    items: [
      {
        id: 'item-1',
        menuItemId: 'dish-wagyu-tomahawk',
        name: 'A5 Miyazaki Wagyu Ribeye & Bone Marrow',
        price: 94.0,
        quantity: 1,
        portion: 'regular',
        selectedOptions: { doneness: 'Medium-Rare (Chef Ideal, 135°F)' },
        specialInstructions: 'Extra coarse flake salt on side',
        status: 'preparing',
        orderedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
        prepTimeMinutes: 18,
      },
      {
        id: 'item-2',
        menuItemId: 'dish-old-fashioned',
        name: 'Smoked Cedarwood Bourbon Old Fashioned',
        price: 22.0,
        quantity: 2,
        portion: 'regular',
        selectedOptions: { smoke: 'Pacific Red Cedar (Warm Woodsy)' },
        status: 'ready',
        orderedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        prepTimeMinutes: 5,
      },
    ],
    status: 'kitchen-prep',
    subtotal: 138.0,
    tax: 12.42,
    serviceFee: 6.9,
    tipAmount: 27.6,
    total: 184.92,
    splitMode: 'single',
    splitCount: 1,
    paidBy: [],
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
];

let liveReservations: any[] = [
  {
    id: 'RES-9421',
    restaurantId: 'lumina-prime',
    restaurantName: 'Lumina Prime Bistro & Raw Bar',
    guestName: 'Claire & Marcus Vance',
    guestEmail: 'claire.vance@example.com',
    guestPhone: '+1 (555) 234-5678',
    partySize: 2,
    date: new Date().toISOString().split('T')[0],
    time: '7:30 PM',
    sectionPreference: 'Romantic Booth',
    tableNumber: 1,
    specialOccasion: '5th Anniversary Celebration',
    dietaryRequests: 'Gluten-Free guest in party',
    status: 'confirmed',
    confirmationCode: 'LUM-8821',
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
];

let liveServiceCalls: any[] = [
  {
    id: 'CALL-1',
    tableNumber: 3,
    type: 'water',
    status: 'pending',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
];

let liveInventoryOverrides: Record<string, { inStock: boolean; stockQuantity: number }> = {
  'dish-wagyu-tomahawk': { inStock: true, stockQuantity: 8 },
  'dish-lobster-ravioli': { inStock: true, stockQuantity: 10 },
};

// ==========================================
// 1. Gemini AI Sommelier & Dietary Advisor API
// ==========================================
app.post('/api/gemini/sommelier', async (req, res) => {
  try {
    const { menuItemName, userQuery, dietaryRestrictions, guestCount, occasion } = req.body;

    const systemInstruction = `You are a World-Class Master Sommelier, Gastronomy Historian, and Nutritional Scientist at a Michelin-caliber 3D AR dining establishment.
Provide personalized, engaging, concise, and sophisticated dining guidance.
Include:
1. Sommelier Wine or Mocktail Pairing with sensory tasting notes.
2. Culinary & Provenance narrative of ingredients.
3. Dietary safety check (e.g. Keto, Celiac, Dairy-Free, Low-Glycemic).
4. Chef's Secret Gastronomy Tip for enjoying the dish.
Format your output with clean markdown headings, bold accents, and bullet points. Keep it refined, elegant, and friendly.`;

    const prompt = `Guest inquiry regarding "${menuItemName}":
Guest Query: "${userQuery || 'Please suggest the best wine pairing, dietary notes, and culinary highlights for this dish.'}"
Dietary Restrictions: ${dietaryRestrictions || 'None'}
Occasion: ${occasion || 'Dining with friends/partner'}
Guest Count: ${guestCount || 2}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      success: true,
      advice: response.text || 'Pairing suggestion generated successfully.',
    });
  } catch (error: any) {
    console.error('Gemini Sommelier Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate sommelier advice',
      advice: `For ${req.body.menuItemName || 'this dish'}, our Master Sommelier recommends a structured vintage red or mineral-driven dry white to elevate the flavor profile.`,
    });
  }
});

// ==========================================
// 2. Orders API (Sync table orders & status)
// ==========================================
app.get('/api/orders', (req, res) => {
  res.json({ success: true, orders: liveOrders });
});

app.post('/api/orders', (req, res) => {
  const newOrder = {
    ...req.body,
    orderId: req.body.orderId || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
  };
  liveOrders.unshift(newOrder);

  // Auto decrement inventory
  if (newOrder.items) {
    newOrder.items.forEach((it: any) => {
      if (liveInventoryOverrides[it.menuItemId]) {
        liveInventoryOverrides[it.menuItemId].stockQuantity = Math.max(
          0,
          liveInventoryOverrides[it.menuItemId].stockQuantity - it.quantity
        );
        if (liveInventoryOverrides[it.menuItemId].stockQuantity === 0) {
          liveInventoryOverrides[it.menuItemId].inStock = false;
        }
      }
    });
  }

  res.json({ success: true, order: newOrder });
});

app.patch('/api/orders/:orderId', (req, res) => {
  const { orderId } = req.params;
  const { status, paidBy } = req.body;

  const order = liveOrders.find((o) => o.orderId === orderId);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  if (status) order.status = status;
  if (paidBy) order.paidBy = [...(order.paidBy || []), ...paidBy];

  res.json({ success: true, order });
});

// ==========================================
// 3. Reservations API
// ==========================================
app.get('/api/reservations', (req, res) => {
  res.json({ success: true, reservations: liveReservations });
});

app.post('/api/reservations', (req, res) => {
  const newRes = {
    ...req.body,
    id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
    confirmationCode: `LUM-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  liveReservations.unshift(newRes);
  res.json({ success: true, reservation: newRes });
});

// ==========================================
// 4. Service Calls (Waiter Assist)
// ==========================================
app.get('/api/service-calls', (req, res) => {
  res.json({ success: true, calls: liveServiceCalls });
});

app.post('/api/service-calls', (req, res) => {
  const newCall = {
    id: `CALL-${Date.now()}`,
    tableNumber: req.body.tableNumber || 1,
    type: req.body.type || 'waiter',
    status: 'pending',
    timestamp: new Date().toISOString(),
  };
  liveServiceCalls.unshift(newCall);
  res.json({ success: true, call: newCall });
});

app.patch('/api/service-calls/:id', (req, res) => {
  const call = liveServiceCalls.find((c) => c.id === req.params.id);
  if (call) {
    call.status = req.body.status || 'resolved';
  }
  res.json({ success: true, call });
});

// ==========================================
// 5. Inventory & 86'd Sync API
// ==========================================
app.get('/api/inventory', (req, res) => {
  res.json({ success: true, inventory: liveInventoryOverrides });
});

app.post('/api/inventory', (req, res) => {
  const { menuItemId, inStock, stockQuantity } = req.body;
  liveInventoryOverrides[menuItemId] = { inStock, stockQuantity };
  res.json({ success: true, inventory: liveInventoryOverrides });
});

// ==========================================
// Vite Middleware & Static Serving Setup
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lumina AR Dine Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
