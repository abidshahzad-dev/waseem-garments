import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-wg flex flex-col items-center py-24 text-center">
      <p className="caps text-ink-soft">Error 404</p>
      <h1 className="display mt-4 text-5xl sm:text-6xl">Page not found</h1>
      <p className="mt-5 max-w-md text-ink-soft">The page you are looking for has moved or no longer exists. Try the shop, or search from the top of the page.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/collections/new-in" className="btn btn-primary">
          Shop new in
        </Link>
        <Link href="/" className="btn btn-light">
          Back to home
        </Link>
      </div>
    </div>
  );
}
