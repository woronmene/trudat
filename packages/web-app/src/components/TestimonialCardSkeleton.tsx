export default function TestimonialCardSkeleton() {
  return (
    <div className="p-6 rounded-lg shadow" style={{ backgroundColor: 'var(--bg-card)' }}>
      <div className="flex items-center mb-4">
        <div className="w-10 h-10 rounded-full animate-pulse mr-3" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
        <div>
          <div className="h-5 w-32 rounded animate-pulse mb-2" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
          <div className="h-4 w-24 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-4 w-full rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
        <div className="h-4 w-5/6 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
        <div className="h-4 w-4/6 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
      </div>
      <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--ui-border)' }}>
        <div className="flex flex-wrap gap-2">
          {[...Array(3)].map((_, index) => (
            <div
              key={index}
              className="h-6 w-16 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}