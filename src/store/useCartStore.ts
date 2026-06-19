import { create } from 'zustand';
import { Product, Customer, TAX_RATE } from '../data/mockData';

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
  stock: number;
  sku: string;
}

export interface Discount {
  type: 'flat' | 'percent';
  value: number;
}

export interface HeldSale {
  id: string;
  label: string;
  items: CartItem[];
  customer: Customer;
  discount: Discount;
  heldAt: Date;
}

export interface CartState {
  items: CartItem[];
  customer: Customer;
  discount: Discount;
  heldSales: HeldSale[];
  paymentMethod: string;
  note: string;
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  setQty: (productId: number, qty: number) => void;
  setCustomer: (customer: Customer) => void;
  setDiscount: (type: 'flat' | 'percent', value: number) => void;
  setPaymentMethod: (method: string) => void;
  holdSale: (label?: string) => void;
  resumeSale: (id: string) => void;
  deleteHeldSale: (id: string) => void;
  clearCart: () => void;
  
  // Math calculations
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxableAmount: () => number;
  getTax: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customer: { id: null, name: 'Walk-in Customer', phone: '' },
  discount: { type: 'flat', value: 0 },
  heldSales: [],
  paymentMethod: 'cash',
  note: '',

  addItem: (product) => {
    const { items } = get();
    const existing = items.find((i) => i.productId === product.id);

    if (existing) {
      if (existing.qty < product.stock) {
        set({
          items: items.map((i) =>
            i.productId === product.id ? { ...i, qty: i.qty + 1 } : i
          ),
        });
      } else {
        throw new Error(`Only ${product.stock} units available.`);
      }
    } else {
      set({
        items: [
          ...items,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            qty: 1,
            stock: product.stock,
            sku: product.sku,
          },
        ],
      });
    }
  },

  removeItem: (productId) => {
    set({
      items: get().items.filter((i) => i.productId !== productId),
    });
  },

  setQty: (productId, qty) => {
    const { items, removeItem } = get();
    const item = items.find((i) => i.productId === productId);
    if (!item) return;

    if (qty <= 0) {
      removeItem(productId);
      return;
    }

    if (qty > item.stock) {
      throw new Error(`Only ${item.stock} units available.`);
    }

    set({
      items: items.map((i) =>
        i.productId === productId ? { ...i, qty } : i
      ),
    });
  },

  setCustomer: (customer) => {
    set({ customer });
  },

  setDiscount: (type, value) => {
    set({ discount: { type, value: Math.max(0, value) } });
  },

  setPaymentMethod: (paymentMethod) => {
    set({ paymentMethod });
  },

  holdSale: (label) => {
    const { items, customer, discount, heldSales, clearCart } = get();
    if (items.length === 0) return;

    const newHeld: HeldSale = {
      id: `HOLD-${Date.now()}`,
      label: label || `Sale #${heldSales.length + 1}`,
      items: items.map((i) => ({ ...i })),
      customer: { ...customer },
      discount: { ...discount },
      heldAt: new Date(),
    };

    set({
      heldSales: [...heldSales, newHeld],
    });
    clearCart();
  },

  resumeSale: (id) => {
    const { heldSales } = get();
    const held = heldSales.find((h) => h.id === id);
    if (!held) return;

    set({
      heldSales: heldSales.filter((h) => h.id !== id),
      items: held.items.map((i) => ({ ...i })),
      customer: { ...held.customer },
      discount: { ...held.discount },
    });
  },

  deleteHeldSale: (id) => {
    set({
      heldSales: get().heldSales.filter((h) => h.id !== id),
    });
  },

  clearCart: () => {
    set({
      items: [],
      customer: { id: null, name: 'Walk-in Customer', phone: '' },
      discount: { type: 'flat', value: 0 },
      paymentMethod: 'cash',
      note: '',
    });
  },

  // Calculations
  getSubtotal: () => {
    return get().items.reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  getDiscountAmount: () => {
    const sub = get().getSubtotal();
    const { discount } = get();
    if (discount.type === 'percent') {
      return sub * (discount.value / 100);
    }
    return Math.min(discount.value, sub);
  },

  getTaxableAmount: () => {
    return get().getSubtotal() - get().getDiscountAmount();
  },

  getTax: () => {
    return get().getTaxableAmount() * TAX_RATE;
  },

  getTotal: () => {
    return get().getTaxableAmount() + get().getTax();
  },

  getItemCount: () => {
    return get().items.reduce((sum, i) => sum + i.qty, 0);
  },
}));
