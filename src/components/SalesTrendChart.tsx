import { useState } from 'react';
import { salesTrend, formatCurrency } from '../data/mockData';

interface SalesTrendChartProps {
  branchName: string;
}

export default function SalesTrendChart({ branchName }: SalesTrendChartProps) {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'hourly'>('daily');

  // Interactive mock multiplier to simulate period changes
  const multiplier = period === 'weekly' ? 5.8 : period === 'hourly' ? 0.12 : 1.0;
  const currentData = salesTrend.map((d) => ({
    ...d,
    sales: Math.round(d.sales * multiplier),
  }));

  const W = 800;
  const H = 180;
  const padL = 60;
  const padR = 20;
  const padT = 15;
  const padB = 30;
  const cW = W - padL - padR;
  const cH = H - padT - padB;

  const maxVal = Math.max(...currentData.map((d) => d.sales));
  const minVal = 0;

  const xScale = (i: number) => padL + (i / (currentData.length - 1)) * cW;
  const yScale = (v: number) => padT + cH - ((v - minVal) / (maxVal - minVal || 1)) * cH;

  const points = currentData.map((d, i) => `${xScale(i)},${yScale(d.sales)}`).join(' ');
  const areaPoints =
    `${padL},${padT + cH} ` +
    currentData.map((d, i) => `${xScale(i)},${yScale(d.sales)}`).join(' ') +
    ` ${padL + cW},${padT + cH}`;

  const gridPercentages = [0, 0.25, 0.5, 0.75, 1];
  const peakIndex = currentData.reduce((maxI, d, i, arr) => (d.sales > arr[maxI].sales ? i : maxI), 0);
  const peakDay = currentData[peakIndex].day;
  const peakSales = currentData[peakIndex].sales;

  // Render hourly axes labels differently
  const getDayLabel = (d: string, i: number) => {
    if (period === 'hourly') {
      return `${8 + i * 2}:00`;
    }
    return d;
  };

  return (
    <div className="sales-trend-card-wrap">
      <div className="card-header">
        <div>
          <div className="card-title">Sales Trend</div>
          <div className="card-subtitle">7-day performance — {branchName || 'Mombasa'}</div>
        </div>
        <div className="chart-toggles">
          <div className="tabs">
            <button
              className={`tab ${period === 'daily' ? 'active' : ''}`}
              onClick={() => setPeriod('daily')}
            >
              Daily
            </button>
            <button
              className={`tab ${period === 'weekly' ? 'active' : ''}`}
              onClick={() => setPeriod('weekly')}
            >
              Weekly
            </button>
            <button
              className={`tab ${period === 'hourly' ? 'active' : ''}`}
              onClick={() => setPeriod('hourly')}
            >
              Hourly
            </button>
          </div>
        </div>
      </div>

      <div className="d-flex items-center gap-3 mb-4">
        <div className="chart-peak-label">
          📈 Peak: {peakDay} — {formatCurrency(peakSales)}
        </div>
        <div className="chart-peak-label" style={{ background: 'var(--green-m)', color: 'var(--green)' }}>
          ↑ 23% vs prev. week
        </div>
      </div>

      <div className="chart-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Sales trend chart for the past 7 days"
          className="chart-svg-container"
          style={{ overflow: 'visible', width: '100%', height: 'auto' }}
        >
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#173B63" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#173B63" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines & vertical axis labels */}
          <g className="chart-grid">
            {gridPercentages.map((pct) => {
              const v = minVal + pct * (maxVal - minVal);
              const y = yScale(v);
              const formattedLabel = formatCurrency(v)
                .replace('KES ', 'K')
                .replace(',000', 'K');
              return (
                <g key={`grid-${pct}`}>
                  <line x1={padL} y1={y} x2={padL + cW} y2={y} className="chart-grid" style={{ stroke: 'var(--border)', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <text x={padL - 8} y={y + 4} textAnchor="end" className="chart-axes" style={{ fill: 'var(--text-3)', fontSize: '10px' }}>
                    {formattedLabel}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Fill Area under Curve */}
          <polygon className="chart-area" points={areaPoints} fill="url(#chartGrad)" opacity="0.12" />

          {/* Stroke Line */}
          <polyline
            className="chart-line"
            points={points}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Dots */}
          <g className="chart-dots">
            {currentData.map((d, i) => (
              <circle
                key={`dot-${i}`}
                className="chart-dot"
                cx={xScale(i)}
                cy={yScale(d.sales)}
                r="4"
                fill="var(--surface)"
                stroke="var(--primary)"
                strokeWidth="2"
                tabIndex={0}
                role="img"
                style={{ cursor: 'pointer' }}
              >
                <title>
                  {getDayLabel(d.day, i)}: {formatCurrency(d.sales)}
                </title>
              </circle>
            ))}
          </g>

          {/* Day / Time labels */}
          <g className="chart-labels">
            {currentData.map((d, i) => (
              <text
                key={`label-${i}`}
                x={xScale(i)}
                y={padT + cH + 22}
                textAnchor="middle"
                className="chart-axes"
                style={{ fill: 'var(--text-2)', fontSize: '10px' }}
              >
                {getDayLabel(d.day, i)}
              </text>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
