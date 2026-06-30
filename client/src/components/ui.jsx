// ─── LoadingSpinner ──────────────────────────────────
export const LoadingSpinner = ({ size = 'md', text = '' }) => {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div
        className={`${sizes[size]} border-4 border-primary border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-muted text-sm font-medium">{text}</p>}
    </div>
  );
};

// ─── EmptyState ──────────────────────────────────────
export const EmptyState = ({ emoji = '🍽️', title, subtitle, actionLabel, onAction, actionTo }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4 animate-fade-in">
      <span className="text-6xl mb-4">{emoji}</span>
      <h3 className="text-lg font-semibold text-dark mb-1">{title}</h3>
      {subtitle && <p className="text-sm text-muted max-w-xs leading-relaxed">{subtitle}</p>}
      {actionLabel && (
        <button onClick={onAction} className="btn-primary mt-5 text-sm">
          {actionLabel}
        </button>
      )}
    </div>
  );
};

// ─── SkeletonCard ────────────────────────────────────
export const SkeletonCard = () => (
  <div className="card overflow-hidden animate-pulse">
    <div className="h-48 bg-gray-100" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-gray-100 rounded-full w-3/4" />
      <div className="h-3 bg-gray-100 rounded-full w-full" />
      <div className="h-3 bg-gray-100 rounded-full w-5/6" />
      <div className="flex gap-2 pt-1">
        <div className="h-3 bg-gray-100 rounded-full w-1/3" />
        <div className="h-3 bg-gray-100 rounded-full w-1/3" />
      </div>
      <div className="h-8 bg-gray-100 rounded-full w-1/3 ml-auto" />
    </div>
  </div>
);

// ─── FilterChips ─────────────────────────────────────
export const FilterChips = ({ filters, active, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {filters.map(({ label, value }) => (
      <button
        key={value}
        onClick={() => onChange(value)}
        className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
          active === value
            ? 'bg-primary border-primary text-dark shadow-soft'
            : 'bg-white border-gray-200 text-dark-2 hover:border-primary hover:bg-primary/10'
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

// ─── StatusBadge ─────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const styles = {
    pending: 'status-pending',
    accepted: 'status-accepted',
    rejected: 'status-rejected',
  };
  const labels = { pending: '⏳ Pending', accepted: '✅ Accepted', rejected: '❌ Rejected' };
  return <span className={styles[status] || 'status-pending'}>{labels[status] || status}</span>;
};
