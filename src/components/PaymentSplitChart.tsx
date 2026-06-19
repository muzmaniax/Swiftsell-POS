import { useState } from 'react';
import { paymentSplit, formatCurrency } from '../data/mockData';

export default function PaymentSplitChart() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const data = paymentSplit;

  // SVG parameters
  const R = 54;
  const r = 36;
  const cx = 70;
  const cy = 70;
  const circumference = 2 * Math.PI * R;
  
  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  let accumulatedPercent = 0;

  return (
    <div className="payment-split-card-wrap">
      <div className="card-header">
        <div>
          <div className="card-title">Payment Methods</div>
          <div className="card-subtitle">Today's split</div>
        </div>
      </div>
      <div className="payment-split-wrap">
        <div className="payment-donut-container" style={{ position: 'relative', width: '140px', height: '140px' }}>
          <svg
            width="140"
            height="140"
            viewBox="0 0 140 140"
            className="payment-donut-svg"
            role="img"
            aria-label="Payment method distribution donut chart"
          >
            {data.map((item, index) => {
              const dash = (item.percent / 100) * circumference;
              const gap = circumference - dash;
              const offset = (accumulatedPercent / 100) * circumference;
              accumulatedPercent += item.percent;

              const isHovered = hoveredIndex === index;

              return (
                <circle
                  key={item.method}
                  cx={cx}
                  cy={cy}
                  r={R}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={R - r}
                  strokeDasharray={`${dash} ${gap}`}
                  strokeDashoffset={-offset}
                  transform={`rotate(-90 ${cx} ${cy})`}
                  aria-label={`${item.method}: ${item.percent}%`}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  style={{
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    opacity: hoveredIndex !== null && !isHovered ? 0.4 : 1,
                    strokeWidth: isHovered ? (R - r) + 4 : R - r,
                  }}
                />
              );
            })}
            
            {/* Center label */}
            <text
              x={cx}
              y={cy - 4}
              textAnchor="middle"
              style={{
                fontSize: '14px',
                fontWeight: 700,
                fill: 'var(--text-1)',
                transition: 'all 0.3s ease'
              }}
            >
              {hoveredIndex !== null 
                ? data[hoveredIndex].amount.toLocaleString() 
                : totalAmount.toLocaleString()
              }
            </text>
            <text
              x={cx}
              y={cy + 14}
              textAnchor="middle"
              style={{
                fontSize: '10px',
                fill: 'var(--text-2)',
              }}
            >
              {hoveredIndex !== null ? `${data[hoveredIndex].method}` : 'KES Total'}
            </text>
          </svg>
        </div>

        <div className="payment-legend" role="list">
          {data.map((d, index) => (
            <div
              key={d.method}
              className="legend-item"
              role="listitem"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{
                cursor: 'pointer',
                borderRadius: '8px',
                padding: '4px 8px',
                transition: 'all 0.2s ease',
                backgroundColor: hoveredIndex === index ? 'var(--primary-m)' : 'transparent',
              }}
            >
              <div className="legend-dot" style={{ background: d.color }}></div>
              <div className="legend-info">
                <div className="legend-method">{d.method}</div>
                <div className="legend-amount">{formatCurrency(d.amount)}</div>
              </div>
              <div className="legend-pct" style={{ fontWeight: hoveredIndex === index ? 'bold' : 'normal' }}>
                {d.percent}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
