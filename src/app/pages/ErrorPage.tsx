'use client'

import Link from 'next/link';

export default function ErrorPage({ error }: { error?: { message?: string; statusText?: string } }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-6">
          <div className="text-6xl font-bold text-primary mb-2">404</div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Page Not Found</h1>
          <p className="text-muted-foreground mb-6">
            {error?.statusText || error?.message || 'The page you are looking for does not exist.'}
          </p>
        </div>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-accent transition-colors shadow-lg"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
