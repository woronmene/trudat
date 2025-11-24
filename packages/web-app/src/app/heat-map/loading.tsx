export default function HeatMapLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 mx-auto" style={{ borderBottomColor: 'var(--brand-primary)' }}></div>
        <p className="mt-4" style={{ color: 'var(--text-secondary)' }}>Loading heatmap...</p>
      </div>
    </div>
  );
}
