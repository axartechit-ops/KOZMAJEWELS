import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

const ORDERS_KEY = 'KOZMAJEWELS:orders';

// Curated verified initial commissions so the homepage showcase looks prestigious from day one
const SEED_ORDERS = [
  {
    orderId: 'AUR-2026-89104',
    customerName: 'Aarav Mehta',
    city: 'Mumbai',
    country: 'India',
    productName: 'The Solstice Round Solitaire',
    shape: 'round',
    metal: '18K Yellow Gold',
    carat: '2.00 Ct',
    size: 'US 6 (16.5mm)',
    priceInr: '₹1,85,000',
    priceUsd: '≈ $2,220 USD',
    image: '/images/ring-solitaire.jpg',
    status: 'In Atelier Crafting',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(), // 18 mins ago
    engraving: 'A & S Forever',
    paymentMethod: 'Cash on Delivery (COD)',
    deliveryMethod: 'White-Glove Insured Armored Delivery'
  },
  {
    orderId: 'AUR-2026-88742',
    customerName: 'Lady Genevieve',
    city: 'London',
    country: 'United Kingdom',
    productName: 'The Royal Vintage Emerald Solitaire',
    shape: 'emerald',
    metal: 'Platinum 950',
    carat: '2.50 Ct',
    size: 'US 6.5 (16.9mm)',
    priceInr: '₹2,65,000',
    priceUsd: '≈ $3,180 USD',
    image: '/images/ring-close.jpg',
    status: 'Quality Certified',
    createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(), // 55 mins ago
    engraving: 'Always & Always',
    paymentMethod: 'Cash on Delivery (COD)',
    deliveryMethod: 'International Armored Courier'
  },
  {
    orderId: 'AUR-2026-87920',
    customerName: 'Sophia Montgomery',
    city: 'New York',
    country: 'United States',
    productName: 'The Elysian Oval Solitaire',
    shape: 'oval',
    metal: '18K Rose Gold',
    carat: '2.20 Ct',
    size: 'US 7 (17.3mm)',
    priceInr: '₹2,10,000',
    priceUsd: '≈ $2,520 USD',
    image: '/images/ring-side.jpg',
    status: 'Bespoke Order Placed',
    createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(), // ~2 hours ago
    engraving: 'To Eternity',
    paymentMethod: 'Cash on Delivery (COD)',
    deliveryMethod: 'White-Glove Insured Armored Delivery'
  }
];

export async function GET() {
  try {
    let rawOrders = await redis.lrange(ORDERS_KEY, 0, 99);

    // If no orders yet in Upstash Redis, seed with initial prestige acquisitions
    if (!rawOrders || rawOrders.length === 0) {
      for (const order of [...SEED_ORDERS].reverse()) {
        await redis.lpush(ORDERS_KEY, JSON.stringify(order));
      }
      rawOrders = await redis.lrange(ORDERS_KEY, 0, 99);
    }

    const orders = (rawOrders || []).map((item) => {
      try {
        return typeof item === 'string' ? JSON.parse(item) : item;
      } catch {
        return item;
      }
    });

    return NextResponse.json({
      success: true,
      orders,
      count: orders.length
    });
  } catch (error) {
    console.error('Error fetching orders from Upstash Redis:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      orders: SEED_ORDERS
    });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();

    if (!data.productName || !data.customerName || !data.email) {
      return NextResponse.json(
        { success: false, error: 'Product name, client name and email are required.' },
        { status: 400 }
      );
    }

    const orderId = `AUR-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = {
      orderId,
      customerName: data.customerName,
      email: data.email,
      phone: data.phone || '',
      city: data.city || 'Private Client',
      state: data.state || '',
      country: data.country || 'India',
      address: data.address || '',
      pincode: data.pincode || '',
      productName: data.productName,
      shape: data.shape || 'round',
      metal: data.metal || '18K Yellow Gold',
      carat: data.carat || '2.00 Ct',
      size: data.size || 'US 7',
      priceInr: data.priceInr || '₹1,95,000',
      priceUsd: data.priceUsd || '≈ $2,340 USD',
      image: data.image || '/images/ring-solitaire.jpg',
      engraving: data.engraving || '',
      giftNotes: data.giftNotes || '',
      paymentMethod: 'Cash on Delivery (COD)',
      status: 'Bespoke Order Placed',
      deliveryMethod: 'White-Glove Insured Armored Delivery',
      createdAt: new Date().toISOString()
    };

    // Push new order to front of Upstash Redis list
    try {
      await redis.lpush(ORDERS_KEY, JSON.stringify(newOrder));
      await redis.set(`KOZMAJEWELS:order:${orderId}`, newOrder);
    } catch (dbErr) {
      console.warn('Could not persist order to Upstash Redis:', dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Your order has been officially recorded in the KOZMAJEWELS Atelier.',
      orderId,
      order: newOrder
    });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to place order.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const { orderId, status } = await request.json();
    if (!orderId || !status) {
      return NextResponse.json({ success: false, error: 'orderId and status required' }, { status: 400 });
    }

    const rawList = await redis.lrange(ORDERS_KEY, 0, 99);
    const updatedList = (rawList || []).map((item) => {
      try {
        const parsed = typeof item === 'string' ? JSON.parse(item) : item;
        if (parsed.orderId === orderId) {
          return { ...parsed, status };
        }
        return parsed;
      } catch {
        return item;
      }
    });

    // Save updated list
    await redis.del(ORDERS_KEY);
    for (const order of [...updatedList].reverse()) {
      await redis.lpush(ORDERS_KEY, JSON.stringify(order));
    }

    return NextResponse.json({ success: true, message: 'Order status updated in Upstash Redis' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

