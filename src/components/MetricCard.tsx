interface MetricCardProps {
  label: string;
  value: string | number;
  trend: string;
  trendDir: 'up' | 'down' | 'neutral';
  trendNote: string;
  icon: React.ReactNode;
  iconClass: 'green' | 'primary' | 'amber' | 'danger';
}

export default function MetricCard({
  label,
  value,
  trend,
  trendDir,
  trendNote,
  icon,
  iconClass,
}: MetricCardProps) {
  const badgeClass =
    trendDir === 'up' ? 'badge-green' : trendDir === 'down' ? 'badge-danger' : 'badge-grey';
  const trendArrow = trendDir === 'up' ? '↑' : trendDir === 'down' ? '↓' : '–';

  return (
    <article className="metric-card" aria-label={`${label}: ${value}`}>
      <div className="d-flex items-center justify-between">
        <div className={`metric-icon ${iconClass}`} aria-hidden="true">
          {icon}
        </div>
        <span className={`badge ${badgeClass}`}>
          {trendArrow} {trend}
        </span>
      </div>
      <div>
        <div className="metric-label">{label}</div>
        <div className="metric-value">{value}</div>
      </div>
      <div className={`metric-trend ${trendDir}`}>
        <span className="text-xs text-muted">{trendNote || '\u00A0'}</span>
      </div>
    </article>
  );
}
