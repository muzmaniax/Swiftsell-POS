import { useState } from 'react';
import AppShell from '../components/AppShell';
import MetricCard from '../components/MetricCard';
import SalesTrendChart from '../components/SalesTrendChart';
import PaymentSplitChart from '../components/PaymentSplitChart';
import { useSessionStore } from '../store/useSessionStore';
import { useToastStore } from '../store/useToastStore';
import { ScreenType } from '../App';
import {
  metrics,
  products,
  cashiers,
  branches,
  recentSales,
  topItems,
  formatCurrency,
  LOW_STOCK_THRESHOLD,
} from '../data/mockData';

interface DashboardProps {
  navigateTo: (screen: ScreenType) => void;
}

export default function Dashboard({ navigateTo }: DashboardProps) {
  const { branch } = useSessionStore();
  const showToast = useToastStore((state) => state.showToast);
  const [snapshotExpanded, setSnapshotExpanded] = useState(false);

  // Filter low stock products
  const lowStockProducts = products
    .filter((p) => p.stock <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.stock - b.stock);

  // Sort cashiers by sales rank
  const sortedCashiers = [...cashiers].sort((a, b) => b.sales - a.sales);

  // Maximum sales amongst branches for progress bar calculations
  const maxBranchSales = Math.max(...branches.map((b) => b.sales));

  const handleAction = (name: string) => {
    showToast(`Performed "${name}" action (Simulated).`, 'success');
  };

  const getMethodBadgeClass = (method: string) => {
    switch (method) {
      case 'M-Pesa':
        return 'badge-primary';
      case 'Cash':
        return 'badge-green';
      case 'Card':
      case 'Credit':
      case 'On Credit':
        return 'badge-amber';
      default:
        return 'badge-grey';
    }
  };

  return (
    <AppShell title="Dashboard" currentScreen="dashboard" navigateTo={navigateTo}>
      <main className="page-body" id="main-content" tabIndex={-1}>
        {/* Page Header */}
        <div className="page-header">
          <div className="page-header-row">
            <div>
              <h1>Dashboard</h1>
              <p>Good morning — here's your business health for today.</p>
            </div>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="dash-layout">
          {/* KPI Cards (4 columns) */}
          <section id="kpi-grid" className="kpi-grid" aria-label="Key performance indicators">
            <MetricCard
              label="Net Sales"
              value={formatCurrency(metrics.netSales)}
              trend="+12.4%"
              trendDir="up"
              trendNote="vs yesterday"
              iconClass="green"
              icon={
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
              }
            />
            <MetricCard
              label="Transactions"
              value={metrics.transactions}
              trend="+3"
              trendDir="up"
              trendNote="vs yesterday"
              iconClass="primary"
              icon={
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              }
            />
            <MetricCard
              label="Avg Basket"
              value={formatCurrency(metrics.avgBasket)}
              trend="+5.2%"
              trendDir="up"
              trendNote="vs last week"
              iconClass="amber"
              icon={
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 01-8 0" />
                </svg>
              }
            />
            <MetricCard
              label="Low Stock Alerts"
              value={metrics.lowStockAlerts}
              trend="Action needed"
              trendDir="down"
              trendNote=""
              iconClass="danger"
              icon={
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              }
            />
          </section>

          {/* Sales Trend Chart (8/12 cols) */}
          <section id="sales-chart-wrap" className="card col-8" aria-label="Sales trend chart">
            <SalesTrendChart branchName={branch} />
          </section>

          {/* Today's Snapshot (4/12 cols) */}
          <section
            id="snapshot-card"
            className={`card col-4 ${snapshotExpanded ? 'is-expanded' : ''}`}
            aria-label="Today's snapshot"
          >
            <div className="card-header">
              <div>
                <div className="card-title">Today's Snapshot</div>
                <div className="card-subtitle">Live business overview</div>
              </div>
              <span className="badge badge-green badge-dot">Live</span>
            </div>
            <div className="snapshot-grid">
              <div className="snapshot-item">
                <div className="snapshot-icon" style={{ background: '#FEF9EC' }}>⭐</div>
                <div>
                  <div className="snapshot-item-key">Best Seller</div>
                  <div className="snapshot-item-val">{metrics.bestSeller}</div>
                </div>
              </div>
              <div className="snapshot-item">
                <div className="snapshot-icon" style={{ background: '#EBF0F8' }}>🏆</div>
                <div>
                  <div className="snapshot-item-key">Top Cashier</div>
                  <div className="snapshot-item-val">{metrics.bestCashier} — KES 3,900</div>
                </div>
              </div>
              <div className="snapshot-item">
                <div className="snapshot-icon" style={{ background: '#EBF7EE' }}>💳</div>
                <div>
                  <div className="snapshot-item-key">Top Payment</div>
                  <div className="snapshot-item-val">M-Pesa · 42% of sales</div>
                </div>
              </div>
              <div className="snapshot-item">
                <div className="snapshot-icon" style={{ background: '#F9FAFB' }}>🔖</div>
                <div>
                  <div className="snapshot-item-key">Discounts</div>
                  <div className="snapshot-item-val">KES 120 applied today</div>
                </div>
              </div>

              {/* Extra snapshots that toggle */}
              {snapshotExpanded && (
                <>
                  <div className="snapshot-item">
                    <div className="snapshot-icon" style={{ background: '#FEF2F2' }}>↩️</div>
                    <div>
                      <div className="snapshot-item-key">Refunds/Voids</div>
                      <div className="snapshot-item-val">1 refund · KES 250</div>
                    </div>
                  </div>
                  <div className="snapshot-item">
                    <div className="snapshot-icon" style={{ background: '#FEF9EC' }}>⏳</div>
                    <div>
                      <div className="snapshot-item-key">Pending Sales</div>
                      <div className="snapshot-item-val">2 held sales in queue</div>
                    </div>
                  </div>
                </>
              )}
            </div>
            <button
              className="btn btn-sm btn-secondary w-full mt-3"
              onClick={() => setSnapshotExpanded(!snapshotExpanded)}
              style={{ height: '32px', minHeight: '32px', fontSize: '0.75rem', borderRadius: 'var(--r-sm)', cursor: 'pointer' }}
            >
              {snapshotExpanded ? 'Show Less' : 'Show More'}
            </button>
          </section>

          {/* Inventory Watch (6/12 cols) */}
          <section id="inventory-watch" className="card col-6" aria-label="Inventory watch panel">
            <div className="card-header">
              <div>
                <div className="card-title">Inventory Watch</div>
                <div className="card-subtitle">{lowStockProducts.length} items need restocking</div>
              </div>
              <span className="badge badge-danger">{lowStockProducts.length} Critical</span>
            </div>
            <div className="table-wrap" style={{ borderRadius: 'var(--r-sm)' }}>
              <table className="data-table" aria-label="Low stock products">
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Category</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Status</th>
                    <th scope="col"></th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.map((p) => {
                    const pct = (p.stock / 24) * 100;
                    const statusClass = p.stock <= 5 ? 'danger' : 'amber';
                    const statusLabel = p.stock <= 5 ? 'Critical' : 'Low';
                    return (
                      <tr key={p.id}>
                        <td data-label="Product">
                          <strong>{p.name}</strong>
                          <br />
                          <span className="text-xs text-muted">{p.sku}</span>
                        </td>
                        <td data-label="Category" className="text-muted">
                          {p.category}
                        </td>
                        <td data-label="Stock">
                          <div className="stock-level-bar">
                            <div className="stock-bar-bg">
                              <div className={`stock-bar-fill ${statusClass}`} style={{ width: `${Math.max(pct, 8)}%` }}></div>
                            </div>
                            <strong>{p.stock}</strong>
                          </div>
                        </td>
                        <td data-label="Status">
                          <span className={`badge badge-${statusClass}`}>{statusLabel}</span>
                        </td>
                        <td>
                          <button className="table-action-btn" onClick={() => handleAction(`Reorder ${p.name}`)}>
                            Reorder
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Cashier performance (6/12 cols) */}
          <section id="cashier-perf" className="card col-6" aria-label="Cashier performance rankings">
            <div className="card-header">
              <div>
                <div className="card-title">Cashier Performance</div>
                <div className="card-subtitle">Today's rankings</div>
              </div>
            </div>
            {sortedCashiers.map((c, i) => (
              <div className="cashier-rank" role="listitem" key={c.id}>
                <div className={`rank-num ${i === 0 ? 'top' : ''}`}>{i === 0 ? '🥇' : i + 1}</div>
                <div className="avatar avatar-sm">{c.name.charAt(0)}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '.9rem', fontWeight: 600, color: 'var(--text-1)' }}>{c.name}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--text-2)' }}>{c.branch}</div>
                </div>
                <div className="cashier-stats">
                  <div className="cashier-stat">
                    <div className="cashier-stat-val">{formatCurrency(c.sales)}</div>
                    <div className="cashier-stat-key">Sales</div>
                  </div>
                  <div className="cashier-stat table-hide-mobile">
                    <div className="cashier-stat-val">{c.transactions}</div>
                    <div className="cashier-stat-key">Txns</div>
                  </div>
                  <div className="cashier-stat table-hide-tablet">
                    <div className="cashier-stat-val">{formatCurrency(c.avgBasket)}</div>
                    <div className="cashier-stat-key">Avg</div>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Branch Summary (full width) */}
          <section id="branch-summary" className="card col-12" aria-label="Branch performance summary">
            <div className="card-header">
              <div>
                <div className="card-title">Branch Summary</div>
                <div className="card-subtitle">All locations today</div>
              </div>
              <button className="btn btn-sm btn-secondary" onClick={() => handleAction('Refresh branch analytics')}>
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: '4px' }}>
                  <polyline points="23 4 23 10 17 10" />
                  <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
                </svg>
                Refresh
              </button>
            </div>
            <div className="table-wrap" style={{ borderRadius: 'var(--r-sm)' }}>
              <table className="data-table" aria-label="Branch performance summary">
                <thead>
                  <tr>
                    <th scope="col">Branch</th>
                    <th scope="col">Net Sales</th>
                    <th scope="col">Transactions</th>
                    <th scope="col" className="table-hide-tablet">Top Item</th>
                    <th scope="col">Performance</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {branches.map((b) => {
                    const pct = Math.round((b.sales / maxBranchSales) * 100);
                    return (
                      <tr key={b.name}>
                        <td data-label="Branch">
                          <div className="d-flex items-center gap-2">
                            <span style={{ fontSize: '.875rem' }}>
                              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                                <circle cx="12" cy="10" r="3" />
                              </svg>
                            </span>
                            <strong>{b.name}</strong>
                          </div>
                        </td>
                        <td data-label="Net Sales">
                          <strong className="text-primary">{formatCurrency(b.sales)}</strong>
                        </td>
                        <td data-label="Transactions">{b.transactions}</td>
                        <td data-label="Top Item" className="text-muted table-hide-tablet text-sm">
                          {b.topItem}
                        </td>
                        <td data-label="Performance" style={{ minWidth: '120px' }}>
                          <div className="d-flex items-center gap-2">
                            <div className="progress-bar" style={{ width: '80px' }}>
                              <div className={`progress-fill ${pct > 70 ? 'green' : 'amber'}`} style={{ width: `${pct}%` }}></div>
                            </div>
                            <span className="text-xs text-muted">{pct}%</span>
                          </div>
                        </td>
                        <td data-label="Status">
                          <span className="badge badge-green">Active</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Sales (8/12 cols) */}
          <section id="recent-sales" className="card col-8" aria-label="Recent sales transactions">
            <div className="card-header">
              <div>
                <div className="card-title">Recent Sales</div>
                <div className="card-subtitle">{recentSales.length} transactions today</div>
              </div>
              <a className="section-link" href="#" onClick={(e) => { e.preventDefault(); handleAction('View all sales list'); }}>
                View all{' '}
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </a>
            </div>
            <div className="table-wrap" style={{ borderRadius: 'var(--r-sm)' }}>
              <table className="data-table" aria-label="Recent sales transactions">
                <thead>
                  <tr>
                    <th scope="col">Receipt No.</th>
                    <th scope="col" className="table-hide-tablet">Customer</th>
                    <th scope="col" className="table-hide-mobile">Cashier</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Method</th>
                    <th scope="col" className="table-hide-tablet">Time</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.map((sale) => (
                    <tr key={sale.id}>
                      <td data-label="Receipt">
                        <strong className="text-primary">{sale.id}</strong>
                      </td>
                      <td data-label="Customer" className="text-muted table-hide-tablet">
                        {sale.customer}
                      </td>
                      <td data-label="Cashier" className="text-muted table-hide-mobile">
                        {sale.cashier}
                      </td>
                      <td data-label="Amount">
                        <strong>{formatCurrency(sale.total)}</strong>
                      </td>
                      <td data-label="Method">
                        <span className={`badge ${getMethodBadgeClass(sale.method)}`}>{sale.method}</span>
                      </td>
                      <td data-label="Time" className="text-muted text-sm table-hide-tablet">
                        {sale.time}
                      </td>
                      <td data-label="Action">
                        <button className="table-action-btn" onClick={() => handleAction(`Inspect receipt ${sale.id}`)}>
                          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: '3px' }}>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Top Items + Payment Split (4/12 cols) */}
          <div className="col-4 d-flex flex-col gap-4">
            <section id="top-items" className="card flex-1" aria-label="Top selling items">
              <div className="card-header">
                <div>
                  <div className="card-title">Top Selling Items</div>
                  <div className="card-subtitle">By units sold today</div>
                </div>
              </div>
              {topItems.map((item, i) => (
                <div
                  className="d-flex items-center gap-3"
                  style={{
                    padding: 'var(--sp-3) 0',
                    borderBottom: i < topItems.length - 1 ? '1px solid var(--border)' : 'none',
                  }}
                  key={item.name}
                >
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: 'var(--primary-m)',
                      color: 'var(--primary)',
                      fontSize: '.75rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-1)' }} className="truncate">
                      {item.name}
                    </div>
                    <div style={{ fontSize: '.75rem', color: 'var(--text-2)' }}>{item.category}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '.875rem', fontWeight: 700, color: 'var(--text-1)' }}>{item.units} units</div>
                    <div style={{ fontSize: '.75rem', color: 'var(--text-2)' }}>{formatCurrency(item.revenue)}</div>
                  </div>
                </div>
              ))}
            </section>
            
            <section id="payment-split" className="card" aria-label="Payment method breakdown">
              <PaymentSplitChart />
            </section>
          </div>

        </div>
      </main>
    </AppShell>
  );
}
