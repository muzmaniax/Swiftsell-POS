import { useState, useMemo, useEffect } from 'react';
import { useCartStore } from '../store/useCartStore';
import { useSessionStore } from '../store/useSessionStore';
import { useToastStore } from '../store/useToastStore';
import Toast from '../components/Toast';
import { ScreenType } from '../App';
import {
  products,
  categories,
  customers as mockCustomers,
  formatCurrency,
  Product,
} from '../data/mockData';

interface PosCheckoutProps {
  navigateTo: (screen: ScreenType) => void;
}

export default function PosCheckout({ navigateTo }: PosCheckoutProps) {
  const { role, name, branch } = useSessionStore();
  const showToast = useToastStore((state) => state.showToast);

  // Cart store bindings
  const {
    items,
    customer,
    discount,
    paymentMethod,
    heldSales,
    addItem,
    removeItem,
    setQty,
    setCustomer,
    setDiscount,
    setPaymentMethod,
    holdSale,
    resumeSale,
    deleteHeldSale,
    clearCart,
    getSubtotal,
    getDiscountAmount,
    getTax,
    getTotal,
  } = useCartStore();

  // Search & Category states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modal / Sheet overlay states
  const [isCustomerOpen, setIsCustomerOpen] = useState(false);
  const [isHeldSalesOpen, setIsHeldSalesOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Payment inputs states
  const [cashTendered, setCashTendered] = useState('');
  const [mpesaRef, setMpesaRef] = useState('');
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [creditReference, setCreditReference] = useState('');
  const [stkPushStatus, setStkPushStatus] = useState<'idle' | 'pending' | 'sent'>('idle');
  
  // Split payment state
  interface SplitRow {
    method: 'cash' | 'mpesa' | 'credit';
    amount: number;
  }
  const [splitRows, setSplitRows] = useState<SplitRow[]>([
    { method: 'cash', amount: 0 },
  ]);

  // Generated checkout variables
  const [generatedReceiptId, setGeneratedReceiptId] = useState('');
  const [checkoutTime, setCheckoutTime] = useState('');

  // Cart values calculations
  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const tax = getTax();
  const total = getTotal();

  // Auto-close overlay drawers on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCustomerOpen(false);
        setIsHeldSalesOpen(false);
        setIsPaymentOpen(false);
        setIsReceiptOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter products based on search & category chip selection
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchQuery =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.barcode.includes(searchQuery);
      return matchCat && matchQuery;
    });
  }, [searchQuery, selectedCategory]);

  const handleAddItemToCart = (product: Product) => {
    try {
      addItem(product);
      showToast(`${product.name} added to cart.`, 'success', 1500);
    } catch (err: any) {
      showToast(err.message || 'Cannot add item.', 'danger');
    }
  };

  const handleQtyChange = (productId: number, qty: number) => {
    try {
      setQty(productId, qty);
    } catch (err: any) {
      showToast(err.message || 'Limit exceeded.', 'danger');
    }
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const barcodeInput = searchQuery.trim();
    const matched = products.find((p) => p.barcode === barcodeInput || p.sku.toLowerCase() === barcodeInput.toLowerCase());
    if (matched) {
      handleAddItemToCart(matched);
      setSearchQuery('');
    } else {
      showToast(`No product matches scan query "${barcodeInput}".`, 'warning');
    }
  };

  // Hold Sale Queue Actions
  const handleHoldSale = () => {
    if (items.length === 0) {
      showToast('Cannot hold an empty cart.', 'warning');
      return;
    }
    const label = prompt('Enter a label/order note for this held transaction:', `Sale #${heldSales.length + 1}`);
    if (label !== null) {
      holdSale(label);
      showToast(`Sale placed in queue (${label || 'Unnamed'}).`, 'success');
    }
  };

  // M-Pesa STK push simulation
  const triggerMpesaStkPush = () => {
    const targetPhone = mpesaPhone.trim();
    if (!targetPhone) {
      showToast('Please enter a phone number to send the M-Pesa STK push.', 'warning');
      return;
    }
    setStkPushStatus('pending');
    showToast(`Sending M-Pesa STK Push to ${targetPhone}...`, 'default', 2000);
    
    setTimeout(() => {
      setStkPushStatus('sent');
      showToast('M-Pesa STK Push response received. Cashier confirmation required.', 'success');
      setMpesaRef('MP-' + Math.random().toString(36).substring(2, 8).toUpperCase());
    }, 2500);
  };

  // Split payment row actions
  const handleAddSplitRow = () => {
    setSplitRows([...splitRows, { method: 'cash', amount: 0 }]);
  };

  const handleRemoveSplitRow = (index: number) => {
    setSplitRows(splitRows.filter((_, i) => i !== index));
  };

  const handleSplitRowChange = (index: number, field: keyof SplitRow, value: any) => {
    const updated = [...splitRows];
    if (field === 'amount') {
      updated[index].amount = Math.max(0, Number(value) || 0);
    } else {
      updated[index].method = value;
    }
    setSplitRows(updated);
  };

  const splitTotalApplied = useMemo(() => {
    return splitRows.reduce((sum, r) => sum + r.amount, 0);
  }, [splitRows]);

  const splitRemainingBalance = useMemo(() => {
    return Math.max(0, total - splitTotalApplied);
  }, [total, splitTotalApplied]);

  // Launch payment drawer
  const handleCheckoutClick = () => {
    if (items.length === 0) return;
    setCashTendered(Math.ceil(total).toString());
    setMpesaRef('');
    setMpesaPhone(customer.phone || '');
    setCreditReference('');
    setStkPushStatus('idle');
    setSplitRows([{ method: 'cash', amount: Math.ceil(total) }]);
    setIsPaymentOpen(true);
  };

  // Complete Transaction Action
  const handleCompleteTransaction = () => {
    // Validation
    if (paymentMethod === 'cash') {
      const tendered = Number(cashTendered) || 0;
      if (tendered < total) {
        showToast('Tendered cash is less than the total amount due.', 'danger');
        return;
      }
    } else if (paymentMethod === 'mpesa' && !mpesaRef.trim()) {
      showToast('Please enter M-Pesa Transaction Reference.', 'danger');
      return;
    } else if (paymentMethod === 'credit') {
      if (customer.id === null) {
        showToast('Selling on credit requires selecting a registered customer.', 'danger');
        return;
      }
    } else if (paymentMethod === 'split') {
      if (splitRemainingBalance > 0.01) {
        showToast(`Remaining balance is ${formatCurrency(splitRemainingBalance)}. Must clear total due.`, 'danger');
        return;
      }
      const hasSplitCredit = splitRows.some(row => row.method === 'credit' && row.amount > 0);
      if (hasSplitCredit && customer.id === null) {
        showToast('Partially paying on credit requires selecting a registered customer.', 'danger');
        return;
      }
    }

    // Success transaction state
    setGeneratedReceiptId(`SS-${Math.floor(1000 + Math.random() * 9000)}`);
    setCheckoutTime(new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }));
    setIsPaymentOpen(false);
    setIsReceiptOpen(true);
    showToast('Transaction completed successfully!', 'success');
  };

  const handleStartNewSale = () => {
    clearCart();
    setIsReceiptOpen(false);
    setSearchQuery('');
  };

  const handleAction = (actionName: string) => {
    showToast(`Performed "${actionName}" action (Simulated).`, 'success');
  };

  const catIcon: Record<string, string> = {
    Food: '🌾',
    Packaging: '📦',
    Hardware: '🔧',
    Household: '🏠',
    All: '✨',
  };

  return (
    <div className="pos-shell">
      {/* POS Topbar */}
      <header className="pos-topbar" id="pos-topbar">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (role !== 'cashier') navigateTo('dashboard');
          }}
          className="pos-logo"
          aria-label="Go to Dashboard"
        >
          <div className="pos-logo-mark">
            <svg width="20" height="20" viewBox="0 0 40 40" fill="none">
              <path d="M8 12h24M8 19h16M8 26h24" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="29" cy="27" r="6" fill="#38A852" />
              <path d="M26.5 27l1.8 1.8 3.2-3.2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span>Swift Sale</span>
        </a>

        <div className="pos-topbar-divider"></div>

        {/* Product Search Form */}
        <div className="pos-search-wrap">
          <form onSubmit={handleBarcodeSubmit} style={{ flex: 1, display: 'flex', alignItems: 'center', position: 'relative' }}>
            <div className="pos-search-icon" aria-hidden="true" style={{ position: 'absolute', left: '12px', display: 'flex', alignItems: 'center' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="search"
              className="pos-search"
              placeholder="Search product, SKU, or barcode…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
              autoComplete="off"
            />
          </form>
        </div>

        <div className="pos-topbar-actions">
          {/* Customer selector btn */}
          <button className="pos-topbar-btn" onClick={() => setIsCustomerOpen(true)} aria-label="Select customer" aria-haspopup="dialog">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px' }}>
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>{customer.name}</span>
          </button>

          <div className="pos-topbar-divider"></div>

          {/* Hold sale btn */}
          <button className="pos-topbar-btn" onClick={handleHoldSale} aria-label="Hold current sale">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px' }}>
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
            <span>Hold</span>
          </button>

          {/* Held sales queue btn */}
          <button className="pos-topbar-btn" onClick={() => setIsHeldSalesOpen(true)} aria-label="View held sales queue" aria-haspopup="dialog">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px' }}>
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            <span>Queue</span>
            {heldSales.length > 0 && (
              <span style={{ marginLeft: '6px', background: 'var(--amber)', color: '#fff', fontSize: '.7rem', fontWeight: 700, padding: '2px 6px', borderRadius: '999px' }}>
                {heldSales.length}
              </span>
            )}
          </button>

          <div className="pos-topbar-divider"></div>

          {/* Cashier info */}
          <div className="pos-cashier-info">
            <div className="avatar avatar-sm">{name.charAt(0)}</div>
            <div>
              <div className="pos-cashier-name">{name}</div>
              <div style={{ fontSize: '.7rem', color: 'rgba(255,255,255,.5)' }}>{branch}</div>
            </div>
          </div>

          <button
            className="pos-topbar-btn"
            onClick={() => {
              useSessionStore.getState().signOut();
              navigateTo('role-selector');
            }}
            aria-label="Sign out"
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </header>

      {/* POS Main Split */}
      <main className="pos-main" role="main" id="product-area" tabIndex={-1}>
        {/* Left Side: Product selection */}
        <section className="pos-product-panel" aria-label="Product selection">
          {/* Category Chips Bar */}
          <div className="pos-filters-bar">
            <div className="pos-category-row chip-row" role="tablist" aria-label="Product Categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {catIcon[cat] || '📁'} {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="pos-product-grid-wrap">
            <div className="product-grid">
              {filteredProducts.length === 0 ? (
                <div className="empty-state" style={{ gridColumn: '1 / -1', padding: '60px 20px' }}>
                  <div className="empty-icon">
                    <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                  <div className="empty-title">No products found</div>
                  <div className="empty-desc">
                    No products match "<strong>{searchQuery || selectedCategory}</strong>". Try another keyword or scan again.
                  </div>
                </div>
              ) : (
                filteredProducts.map((p) => {
                  const isLowStock = p.stock > 0 && p.stock <= 5;
                  const isOut = p.stock === 0;
                  const inCartItem = items.find((i) => i.productId === p.id);
                  const inCart = inCartItem ? inCartItem.qty : 0;
                  const icon = catIcon[p.category] || '📦';
                  const iconBg = {
                    Food: '#EBF7EE',
                    Packaging: '#EBF0F8',
                    Hardware: '#FEF9EC',
                    Household: '#F9FAFB',
                  }[p.category] || '#F3F4F6';

                  return (
                    <article
                      key={p.id}
                      className={`product-card ${isOut ? 'out-of-stock' : ''} ${isLowStock ? 'low-stock' : ''} ${inCart > 0 ? 'product-card-added' : ''}`}
                      onClick={() => !isOut && handleAddItemToCart(p)}
                      role="button"
                      tabIndex={isOut ? -1 : 0}
                      aria-label={`${p.name}, Price: ${formatCurrency(p.price)}, Stock: ${p.stock}`}
                    >
                      {isLowStock && !isOut && <div className="product-low-stock-badge">Low Stock</div>}
                      {inCart > 0 && <div className="product-add-indicator">{inCart}</div>}
                      <div className="product-card-icon" style={{ background: iconBg }} aria-hidden="true">
                        {icon}
                      </div>
                      <div>
                        <div className="product-card-category">{p.category}</div>
                        <div className="product-card-name">{p.name}</div>
                      </div>
                      <div className="product-card-price">{formatCurrency(p.price)}</div>
                      <div className="product-card-stock" aria-label={isOut ? 'Out of stock' : `${p.stock} in stock`}>
                        {isOut ? <span style={{ color: 'var(--danger)' }}>Out of stock</span> : `${p.stock} in stock`}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Right Side: Cart Panel */}
        <aside className="pos-cart-panel" aria-label="Shopping cart">
          {/* Cart Header */}
          <div className="cart-header">
            <div className="cart-title">
              Cart
              <span className="cart-count">{items.reduce((s, i) => s + i.qty, 0)}</span>
            </div>
            <div className="d-flex gap-2">
              <button
                className="btn btn-ghost btn-sm btn-icon"
                onClick={handleHoldSale}
                style={{ cursor: 'pointer' }}
                aria-label="Hold current sale"
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              </button>
            </div>
          </div>

          {/* Customer Bar */}
          <div
            className="cart-customer-bar"
            onClick={() => setIsCustomerOpen(true)}
            role="button"
            tabIndex={0}
            aria-label="Select customer"
            aria-haspopup="dialog"
          >
            <div className="customer-icon" aria-hidden="true">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <span className="customer-name">{customer.name}</span>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>

          {/* Cart Items list */}
          <div className="cart-items-wrap">
            {items.length === 0 ? (
              <div className="cart-empty">
                <div className="cart-empty-icon" aria-hidden="true">
                  <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                  </svg>
                </div>
                <div className="cart-empty-title">Cart is empty</div>
                <div className="cart-empty-desc">Tap products or scan a barcode to start a sale.</div>
              </div>
            ) : (
              <ul aria-label="Cart items" role="list">
                {items.map((item) => (
                  <li key={item.productId} className="cart-item" role="listitem">
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.name}</div>
                      <div className="cart-item-sku">{item.sku}</div>
                      <div className="cart-item-controls">
                        <div className="qty-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                          <button
                            className="qty-btn"
                            onClick={() => handleQtyChange(item.productId, item.qty - 1)}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <input
                            className="qty-input"
                            type="number"
                            min="1"
                            max={item.stock}
                            value={item.qty}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              if (!isNaN(val) && val > 0) handleQtyChange(item.productId, val);
                            }}
                            aria-label={`Quantity: ${item.qty}`}
                          />
                          <button
                            className="qty-btn"
                            onClick={() => handleQtyChange(item.productId, item.qty + 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="remove-item-btn"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                            <path d="M10 11v6M14 11v6" />
                            <path d="M9 6V4h6v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="d-flex flex-col items-end">
                      <div className="cart-item-price mono">{formatCurrency(item.price * item.qty)}</div>
                      <div className="cart-item-unit-price mono">{formatCurrency(item.price)} each</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Cart Footer */}
          <div className="cart-footer">
            {/* Discount row */}
            <div className="cart-discount-row">
              <div className="input-group flex-1">
                <span className="input-icon-left" aria-hidden="true">
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                    <line x1="7" y1="7" x2="7.01" y2="7" />
                  </svg>
                </span>
                <input
                  className="input input-sm"
                  type="number"
                  min="0"
                  placeholder="Discount"
                  value={discount.value || ''}
                  onChange={(e) => setDiscount(discount.type, Number(e.target.value) || 0)}
                  aria-label="Discount amount"
                  style={{ paddingLeft: '36px' }}
                />
              </div>
              <select
                className="select"
                value={discount.type}
                onChange={(e) => setDiscount(e.target.value as 'flat' | 'percent', discount.value)}
                aria-label="Discount type"
                style={{ width: '90px', height: '38px', fontSize: '.8125rem', paddingLeft: '10px' }}
              >
                <option value="flat">KES</option>
                <option value="percent">%</option>
              </select>
            </div>

            {/* Calculations summaries */}
            <div className="cart-totals">
              <div className="cart-total-row">
                <span className="cart-total-key">Subtotal</span>
                <span className="cart-total-val mono">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="cart-total-row text-green">
                  <span className="cart-total-key" style={{ color: 'var(--green)' }}>Discount</span>
                  <span className="cart-total-val mono" style={{ color: 'var(--green)' }}>− {formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="cart-total-row">
                <span className="cart-total-key">VAT (16%)</span>
                <span className="cart-total-val mono">{formatCurrency(tax)}</span>
              </div>
            </div>

            <div className="cart-total-final">
              <span className="cart-total-final-key">Total</span>
              <span className="cart-total-final-val mono">{formatCurrency(total)}</span>
            </div>

            {/* Clear/Note actions */}
            <div className="cart-actions-row">
              <button
                className="btn btn-secondary btn-sm flex-1"
                onClick={() => {
                  if (items.length > 0 && confirm('Clear all items from cart?')) {
                    clearCart();
                  }
                }}
                disabled={items.length === 0}
              >
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4h6v2" />
                </svg>{' '}
                Clear
              </button>
              <button
                className="btn btn-secondary btn-sm flex-1"
                onClick={() => handleAction('Add Order Note')}
              >
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>{' '}
                Note
              </button>
            </div>

            {/* Pay Button */}
            <button
              className="checkout-btn"
              onClick={handleCheckoutClick}
              disabled={items.length === 0}
              aria-label={`Checkout — Total ${formatCurrency(total)}`}
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Checkout — {formatCurrency(total)}
            </button>
          </div>
        </aside>
      </main>

      {/* MODAL 1: Select Customer Overlay */}
      {isCustomerOpen && (
        <div className="modal-overlay open" onClick={() => setIsCustomerOpen(false)}>
          <div className="modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Select Customer</span>
              <button className="modal-close" onClick={() => setIsCustomerOpen(false)} aria-label="Close customer selector">
                ✕
              </button>
            </div>
            <div className="modal-body" role="listbox" aria-label="Customers">
              {/* Walk-in Option */}
              <div
                className={`customer-option ${customer.id === null ? 'selected' : ''}`}
                onClick={() => {
                  setCustomer({ id: null, name: 'Walk-in Customer', phone: '' });
                  setIsCustomerOpen(false);
                }}
                role="option"
                tabIndex={0}
                aria-selected={customer.id === null}
              >
                <div className="avatar avatar-sm" style={{ background: 'var(--primary-m)', color: 'var(--primary)' }}>W</div>
                <div>
                  <div className="customer-name-main">Walk-in Customer</div>
                  <div className="customer-phone">No phone — cash walk-in</div>
                </div>
                <span className="badge badge-grey">Default</span>
              </div>

              <div className="divider" style={{ margin: '12px 0' }}></div>

              {/* Customer choices */}
              <div id="customer-list">
                {mockCustomers.map((c) => (
                  <div
                    key={c.id ?? 'walkin-c'}
                    className={`customer-option ${customer.id === c.id ? 'selected' : ''}`}
                    onClick={() => {
                      setCustomer(c);
                      setIsCustomerOpen(false);
                    }}
                    role="option"
                    tabIndex={0}
                    aria-selected={customer.id === c.id}
                  >
                    <div className="avatar avatar-sm" style={{ background: 'var(--primary-m)', color: 'var(--primary)' }}>
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <div className="customer-name-main">{c.name}</div>
                      <div className="customer-phone">{c.phone}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 1: Held sales queue list */}
      {isHeldSalesOpen && (
        <>
          <div className="drawer-overlay open" id="held-overlay" onClick={() => setIsHeldSalesOpen(false)}></div>
          <div className="drawer open" id="held-drawer" role="dialog" aria-modal="true" aria-labelledby="held-drawer-title">
            <div className="drawer-header">
              <h2 className="drawer-title" id="held-drawer-title">Held Transactions Queue</h2>
              <button className="modal-close" onClick={() => setIsHeldSalesOpen(false)} aria-label="Close drawer">✕</button>
            </div>
            <div className="drawer-body" style={{ padding: '16px' }}>
              {heldSales.length === 0 ? (
                <div className="empty-state" style={{ padding: '40px 10px' }}>
                  <div className="empty-icon">⏳</div>
                  <div className="empty-title">Queue is empty</div>
                  <div className="empty-desc">No paused orders found.</div>
                </div>
              ) : (
                heldSales.map((held) => (
                  <div
                    key={held.id}
                    className="held-sale-item"
                    onClick={() => {
                      resumeSale(held.id);
                      setIsHeldSalesOpen(false);
                      showToast(`Resumed "${held.label}" transaction.`, 'success');
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Resume ${held.label}`}
                  >
                    <div style={{ fontSize: '1.25rem', flexShrink: 0 }}>⏳</div>
                    <div className="held-sale-info">
                      <div className="held-sale-label">{held.label}</div>
                      <div className="held-sale-meta">
                        {held.items.length} items • {formatCurrency(held.items.reduce((s, i) => s + i.price * i.qty, 0))}
                      </div>
                      <div className="text-xs text-muted">Customer: {held.customer.name}</div>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          resumeSale(held.id);
                          setIsHeldSalesOpen(false);
                          showToast(`Resumed "${held.label}" transaction.`, 'success');
                        }}
                        style={{ height: '28px', minHeight: '28px', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        Resume
                      </button>
                      <button
                        className="btn btn-sm btn-secondary text-danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteHeldSale(held.id);
                          showToast(`Deleted queue order "${held.label}".`, 'warning');
                        }}
                        style={{ height: '28px', minHeight: '28px', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* DRAWER 2: Checkout / Payment Details input sheets */}
      {isPaymentOpen && (
        <>
          <div className="drawer-overlay open" id="payment-overlay" onClick={() => setIsPaymentOpen(false)}></div>
          <div className="drawer open" id="payment-drawer" role="dialog" aria-modal="true" aria-labelledby="payment-drawer-title" style={{ maxWidth: '500px' }}>
            <div className="drawer-header">
              <h2 className="drawer-title" id="payment-drawer-title">Choose Payment Method</h2>
              <button className="modal-close" onClick={() => setIsPaymentOpen(false)} aria-label="Close drawer">✕</button>
            </div>
            
            <div className="drawer-body" style={{ padding: '20px' }}>
              <div style={{ textAlign: 'center', marginBottom: '20px', padding: '16px', background: 'var(--primary-m)', borderRadius: '16px' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>Amount Due</div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', marginTop: '4px' }}>
                  {formatCurrency(total)}
                </div>
              </div>

              <div className="checkout-section-title">Select Payment Method</div>
              {/* Tabs for payment types using the designed classes */}
              <div className="payment-tab-btns" role="tablist" aria-label="Payment methods">
                <button
                  className={`payment-tab-btn ${paymentMethod === 'cash' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('cash')}
                  role="tab"
                  aria-selected={paymentMethod === 'cash'}
                >
                  <span className="payment-icon">💵</span>
                  <span className="payment-label">Cash</span>
                </button>
                <button
                  className={`payment-tab-btn ${paymentMethod === 'mpesa' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('mpesa')}
                  role="tab"
                  aria-selected={paymentMethod === 'mpesa'}
                >
                  <span className="payment-icon">📱</span>
                  <span className="payment-label">M-Pesa</span>
                </button>
                <button
                  className={`payment-tab-btn ${paymentMethod === 'credit' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('credit')}
                  role="tab"
                  aria-selected={paymentMethod === 'credit'}
                >
                  <span className="payment-icon">🤝</span>
                  <span className="payment-label">On Credit</span>
                </button>
                <button
                  className={`payment-tab-btn ${paymentMethod === 'split' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('split')}
                  role="tab"
                  aria-selected={paymentMethod === 'split'}
                >
                  <span className="payment-icon">⚖️</span>
                  <span className="payment-label">Split</span>
                </button>
              </div>

              {/* Tab Body: Cash */}
              {paymentMethod === 'cash' && (
                <div>
                  <div className="mb-3">
                    <label className="form-label" style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Cash Tendered</label>
                    <input
                      type="number"
                      className="input"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      placeholder="Enter amount given"
                      style={{ fontSize: '1.25rem', height: '48px' }}
                    />
                  </div>
                  {/* Quick cash pills */}
                  <div className="quick-amounts">
                    {[100, 200, 500, 1000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setCashTendered(amt.toString())}
                        className={`quick-amt-btn ${cashTendered === amt.toString() ? 'active' : ''}`}
                      >
                        {amt}
                      </button>
                    ))}
                    <button
                      onClick={() => setCashTendered(Math.ceil(total).toString())}
                      className={`quick-amt-btn ${cashTendered === Math.ceil(total).toString() ? 'active' : ''}`}
                    >
                      Exact
                    </button>
                  </div>
                  
                  {/* Change calculator output */}
                  {Number(cashTendered) >= total && (
                    <div className="change-due-box">
                      <div className="change-label">Change Due</div>
                      <div className="change-amount mono">
                        {formatCurrency(Number(cashTendered) - total)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab Body: M-Pesa push */}
              {paymentMethod === 'mpesa' && (
                <div>
                  <div className="mb-3">
                    <label className="form-label" style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Customer Phone Number</label>
                    <input
                      type="tel"
                      className="input"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      placeholder="e.g. 0712345678"
                      style={{ height: '40px' }}
                    />
                    <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                      Prefilled if customer is selected. You can override or type any number directly.
                    </div>
                  </div>

                  <div style={{ padding: '16px', background: 'var(--bg)', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '16px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)' }}>STK Push Simulation</div>
                    <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                      Sends a pop-up confirmation screen to: <strong>{mpesaPhone || 'None Entered'}</strong>
                    </div>
                    
                    <button
                      className="btn btn-secondary mt-3"
                      onClick={triggerMpesaStkPush}
                      style={{ cursor: 'pointer', height: '36px', fontSize: '0.8rem' }}
                    >
                      Trigger STK Push
                    </button>

                    {stkPushStatus === 'pending' && (
                      <div className="text-xs text-primary font-semibold mt-3">
                        ⏳ STK Push sent... Waiting for pin entry on device...
                      </div>
                    )}
                    {stkPushStatus === 'sent' && (
                      <div className="text-xs text-green font-semibold mt-3" style={{ color: 'var(--green)' }}>
                        ✓ M-Pesa STK push completed successfully. Reference auto-filled.
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label" style={{ display: 'block', marginBottom: '6px' }}>Transaction Ref Code</label>
                    <input
                      type="text"
                      className="input"
                      value={mpesaRef}
                      onChange={(e) => setMpesaRef(e.target.value.toUpperCase())}
                      placeholder="e.g. RK92JSK82S"
                      style={{ textTransform: 'uppercase' }}
                    />
                  </div>
                </div>
              )}

              {/* Tab Body: Credit */}
              {paymentMethod === 'credit' && (
                <div>
                  <div className="mb-3">
                    <label className="form-label" style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Customer Account Status</label>
                    <div style={{ padding: '12px', background: 'var(--bg)', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.875rem' }}>
                      {customer.id === null ? (
                        <span style={{ color: 'var(--danger)', fontWeight: 600 }}>
                          ⚠️ No customer selected. Registered customer required for credit sales.
                        </span>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>Customer: <strong>{customer.name}</strong></span>
                          <span className="badge badge-green">Account Active</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Credit Reference / PO No.</label>
                    <input
                      type="text"
                      className="input"
                      value={creditReference}
                      onChange={(e) => setCreditReference(e.target.value)}
                      placeholder="e.g. PO-98231 or Credit Agreement ID"
                      style={{ height: '40px' }}
                    />
                  </div>
                </div>
              )}

              {/* Tab Body: Split Payment */}
              {paymentMethod === 'split' && (
                <div>
                  <div className="d-flex items-center justify-between mb-3">
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-2)' }}>Payment Splitting rows</span>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={handleAddSplitRow}
                      style={{ height: '26px', fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      + Add row
                    </button>
                  </div>
                  {splitRows.map((row, i) => (
                    <div key={i} className="split-payment-row">
                      <select
                        className="select"
                        value={row.method}
                        onChange={(e) => handleSplitRowChange(i, 'method', e.target.value)}
                        style={{ width: '120px', height: '38px', fontSize: '0.85rem' }}
                      >
                        <option value="cash">Cash</option>
                        <option value="mpesa">M-Pesa</option>
                        <option value="credit">On Credit</option>
                      </select>
                      <input
                        type="number"
                        className="input"
                        value={row.amount || ''}
                        onChange={(e) => handleSplitRowChange(i, 'amount', e.target.value)}
                        placeholder="Amount"
                        style={{ flex: 1, height: '38px' }}
                      />
                      {splitRows.length > 1 && (
                        <button
                          className="btn btn-sm btn-secondary text-danger"
                          onClick={() => handleRemoveSplitRow(i)}
                          style={{ width: '38px', height: '38px', cursor: 'pointer', padding: 0 }}
                          aria-label="Remove split row"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}

                  <div className={`split-remaining-banner ${splitRemainingBalance === 0 ? 'paid' : ''}`}>
                    <div>
                      <div className="split-remaining-label">
                        {splitRemainingBalance === 0 ? 'Cleared ✓' : 'Remaining Balance'}
                      </div>
                      <div className="split-remaining-amount mono">
                        {formatCurrency(splitRemainingBalance)}
                      </div>
                    </div>
                    <div className="text-xs text-muted" style={{ textAlign: 'right' }}>
                      Applied: {formatCurrency(splitTotalApplied)}
                    </div>
                  </div>
                </div>
              )}

              <button
                className="btn btn-primary w-full mt-4"
                onClick={handleCompleteTransaction}
                style={{ height: '48px', cursor: 'pointer', background: 'var(--green)' }}
              >
                Complete checkout
              </button>
            </div>
          </div>
        </>
      )}

      {/* RECEIPT Success overlay */}
      {isReceiptOpen && (
        <div className="receipt-overlay open" id="receipt-modal">
          <div className="receipt-card" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
            <div className="receipt-success-icon">
              <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            
            <h2 className="receipt-success-title" id="receipt-title">Payment Confirmed</h2>
            <div className="receipt-no">Receipt No: {generatedReceiptId}</div>

            {/* Receipt details */}
            <div className="receipt-details" style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
              <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1rem', marginBottom: '8px' }}>
                SWIFT SALE POS
              </div>
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>Branch: {branch}</div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Receipt No:</span>
                <strong>{generatedReceiptId}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Date/Time:</span>
                <span>Jun 19, 2026 {checkoutTime}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span>Customer:</span>
                <span>{customer.name}</span>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', padding: '8px 0', marginBottom: '8px' }}>
                {items.map((item) => (
                  <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>
                      {item.name} x{item.qty}
                    </span>
                    <span>{formatCurrency(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>Subtotal:</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--danger)' }}>
                    <span>Discount:</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>VAT (16%):</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.95rem', marginTop: '6px', borderTop: '1px solid var(--border)', paddingTop: '6px' }}>
                  <span>Grand Total:</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', marginTop: '8px', paddingTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span>Paid Via:</span>
                  <div style={{ textAlign: 'right' }}>
                    {paymentMethod === 'split' ? (
                      splitRows.filter(r => r.amount > 0).map((r, idx) => (
                        <div key={idx} style={{ textTransform: 'capitalize' }}>
                          {r.method === 'credit' ? 'On Credit' : r.method}: {formatCurrency(r.amount)}
                        </div>
                      ))
                    ) : (
                      <span style={{ textTransform: 'capitalize' }}>
                        {paymentMethod === 'credit'
                          ? `On Credit ${creditReference ? `(${creditReference})` : ''}`
                          : paymentMethod === 'mpesa'
                          ? `M-Pesa (${mpesaRef})`
                          : paymentMethod}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="receipt-actions">
              <button
                className="btn btn-green btn-lg btn-full"
                onClick={handleStartNewSale}
                style={{ background: 'var(--green)' }}
              >
                New Transaction
              </button>
              <div className="receipt-secondary-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleAction('Print physical receipt')}
                >
                  Print
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleAction('WhatsApp digital receipt')}
                >
                  WhatsApp
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleAction('Email digital receipt')}
                >
                  Email
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Toast />
    </div>
  );
}
