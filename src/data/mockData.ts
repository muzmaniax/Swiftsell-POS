export const CURRENCY = 'KES';
export const TAX_RATE = 0.16;
export const LOW_STOCK_THRESHOLD = 10;

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
  sku: string;
  barcode: string;
}

export interface Cashier {
  id: number;
  name: string;
  branch: string;
  sales: number;
  transactions: number;
  avgBasket: number;
  refunds: number;
}

export interface Branch {
  name: string;
  sales: number;
  transactions: number;
  topItem: string;
}

export interface DashboardMetrics {
  netSales: number;
  transactions: number;
  customers: number;
  avgBasket: number;
  lowStockAlerts: number;
  bestSeller: string;
  bestCashier: string;
}

export interface SalesTrendData {
  day: string;
  sales: number;
}

export interface RecentSale {
  id: string;
  time: string;
  cashier: string;
  items: number;
  total: number;
  method: string;
  customer: string;
}

export interface TopItem {
  name: string;
  units: number;
  revenue: number;
  category: string;
}

export interface PaymentSplitData {
  method: string;
  amount: number;
  percent: number;
  color: string;
}

export interface RefundData {
  id: string;
  time: string;
  cashier: string;
  reason: string;
  amount: number;
  status: string;
}

export interface Customer {
  id: number | null;
  name: string;
  phone: string;
}

export const products: Product[] = [
  { id: 1, name: 'Bale Packaging Bag 2kg', price: 250, category: 'Packaging', stock: 18, sku: 'PKG-001', barcode: '6001234500001' },
  { id: 2, name: 'Coat Hook',              price: 150, category: 'Hardware',   stock: 6,  sku: 'HRD-001', barcode: '6001234500002' },
  { id: 3, name: 'Heri Maize Flour 1kg',   price: 120, category: 'Food',       stock: 24, sku: 'FD-001',  barcode: '6001234500003' },
  { id: 4, name: 'Packaging Bag 2kg Pkts', price: 300, category: 'Packaging', stock: 4,  sku: 'PKG-002', barcode: '6001234500004' },
  { id: 5, name: 'Rice 2kg',               price: 420, category: 'Food',       stock: 15, sku: 'FD-002',  barcode: '6001234500005' },
  { id: 6, name: 'Cooking Oil 1L',         price: 380, category: 'Food',       stock: 8,  sku: 'FD-003',  barcode: '6001234500006' },
  { id: 7, name: 'Tissue Pack',            price: 220, category: 'Household',  stock: 12, sku: 'HH-001',  barcode: '6001234500007' },
  { id: 8, name: 'Sugar 1kg',              price: 180, category: 'Food',       stock: 20, sku: 'FD-004',  barcode: '6001234500008' },
];

export const categories: string[] = ['All', ...new Set(products.map(p => p.category))];

export const cashiers: Cashier[] = [
  { id: 1, name: 'Jane',  branch: 'Mombasa',      sales: 3900, transactions: 12, avgBasket: 325, refunds: 1 },
  { id: 2, name: 'Tom',   branch: 'Nairobi',       sales: 2800, transactions: 9,  avgBasket: 311, refunds: 0 },
  { id: 3, name: 'Amina', branch: 'Naivas',        sales: 1950, transactions: 7,  avgBasket: 279, refunds: 2 },
];

export const branches: Branch[] = [
  { name: 'Mombasa',       sales: 3900, transactions: 12, topItem: 'Bale Packaging Bag 2kg' },
  { name: 'Nairobi',       sales: 2800, transactions: 9,  topItem: 'Rice 2kg' },
  { name: 'Walk-In/Shops', sales: 1200, transactions: 5,  topItem: 'Tissue Pack' },
  { name: 'Naivas',        sales: 1950, transactions: 7,  topItem: 'Cooking Oil 1L' },
];

export const metrics: DashboardMetrics = {
  netSales: 3900,
  transactions: 12,
  customers: 4,
  avgBasket: 325,
  lowStockAlerts: 7,
  bestSeller: 'Bale Packaging Bag 2kg',
  bestCashier: 'Jane',
};

export const salesTrend: SalesTrendData[] = [
  { day: 'Mon', sales: 2100 },
  { day: 'Tue', sales: 3400 },
  { day: 'Wed', sales: 2800 },
  { day: 'Thu', sales: 4200 },
  { day: 'Fri', sales: 3900 },
  { day: 'Sat', sales: 5100 },
  { day: 'Sun', sales: 1800 },
];

export const recentSales: RecentSale[] = [
  { id: 'SS-0012', time: '11:45 AM', cashier: 'Jane', items: 3, total: 670,  method: 'M-Pesa', customer: 'Walk-in' },
  { id: 'SS-0011', time: '11:22 AM', cashier: 'Jane', items: 1, total: 250,  method: 'Cash',   customer: 'Walk-in' },
  { id: 'SS-0010', time: '11:05 AM', cashier: 'Jane', items: 5, total: 1180, method: 'Credit',   customer: 'Wanjiku M.' },
  { id: 'SS-0009', time: '10:48 AM', cashier: 'Jane', items: 2, total: 540,  method: 'Cash',   customer: 'Walk-in' },
  { id: 'SS-0008', time: '10:30 AM', cashier: 'Jane', items: 4, total: 920,  method: 'M-Pesa', customer: 'Walk-in' },
  { id: 'SS-0007', time: '10:12 AM', cashier: 'Jane', items: 1, total: 150,  method: 'Cash',   customer: 'Walk-in' },
  { id: 'SS-0006', time: '09:55 AM', cashier: 'Jane', items: 2, total: 390,  method: 'Credit',   customer: 'Mwangi K.' },
];

export const topItems: TopItem[] = [
  { name: 'Bale Packaging Bag 2kg', units: 24, revenue: 6000, category: 'Packaging' },
  { name: 'Rice 2kg',               units: 18, revenue: 7560, category: 'Food' },
  { name: 'Cooking Oil 1L',         units: 15, revenue: 5700, category: 'Food' },
  { name: 'Heri Maize Flour 1kg',   units: 14, revenue: 1680, category: 'Food' },
  { name: 'Tissue Pack',            units: 11, revenue: 2420, category: 'Household' },
];

export const paymentSplit: PaymentSplitData[] = [
  { method: 'Cash',   amount: 1450, percent: 37, color: '#38A852' },
  { method: 'M-Pesa', amount: 1620, percent: 42, color: '#173B63' },
  { method: 'Credit', amount: 830,  percent: 21, color: '#F59E0B' },
];

export const refunds: RefundData[] = [
  { id: 'REF-001', time: '10:20 AM', cashier: 'Jane', reason: 'Wrong item', amount: 250, status: 'Approved' },
];

export const customers: Customer[] = [
  { id: 1, name: 'Wanjiku M.', phone: '0712345678' },
  { id: 2, name: 'Mwangi K.',  phone: '0723456789' },
  { id: 3, name: 'Aisha H.',   phone: '0734567890' },
];

export function formatCurrency(amount: number): string {
  return `${CURRENCY} ${Number(amount).toLocaleString('en-KE')}`;
}

export function formatTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
}

export function generateReceiptNumber(): string {
  return `SS-${String(Math.floor(Math.random() * 9000) + 1000)}`;
}
