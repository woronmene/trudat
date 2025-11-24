export default function CreatePollLoading() {
  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="max-w-2xl mx-auto">
        <div className="backdrop-blur-lg rounded-2xl p-8 shadow-xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--ui-border)', borderWidth: '1px' }}>
          {/* Title skeleton */}
          <div className="h-8 rounded animate-pulse mb-8" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
          
          {/* Form skeleton */}
          <div className="space-y-6">
            {/* Title input skeleton */}
            <div>
              <div className="h-4 rounded animate-pulse mb-2 w-1/3" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
              <div className="h-10 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
            </div>
            
            {/* Description input skeleton */}
            <div>
              <div className="h-4 rounded animate-pulse mb-2 w-1/4" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
              <div className="h-20 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
            </div>
            
            {/* End date skeleton */}
            <div>
              <div className="h-4 rounded animate-pulse mb-2 w-1/5" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
              <div className="h-10 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
            </div>
            
            {/* Options skeleton */}
            <div>
              <div className="h-4 rounded animate-pulse mb-2 w-1/6" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
              <div className="space-y-3">
                <div className="h-10 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
                <div className="h-10 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
              </div>
            </div>
            
            {/* Submit button skeleton */}
            <div className="pt-6">
              <div className="h-12 rounded animate-pulse" style={{ backgroundColor: 'var(--bg-tertiary)' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
