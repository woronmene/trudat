export default function PollLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2" style={{ borderColor: 'var(--brand-primary)' }}></div>
    </div>
  );
} 