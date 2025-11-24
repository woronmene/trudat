import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>404 - Page Not Found</h1>
        <p className="text-lg mb-8" style={{ color: 'var(--text-secondary)' }}>The page you are looking for does not exist.</p>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 font-semibold rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--text-inverse)' }}
        >
          Return Home
        </Link>
      </div>
    </div>
  );
} 