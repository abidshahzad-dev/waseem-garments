import Link from 'next/link';
import { Logo } from '@/components/brand/logo';

export default function RootNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <Logo />
      <p className="caps mt-14 text-ink-soft">Error 404</p>
      <h1 className="display mt-4 text-5xl">Page not found</h1>
      <p className="mt-4 max-w-md text-ink-soft">The page you are looking for has moved or no longer exists.</p>
      <Link href="/" className="btn btn-primary mt-8">
        Back to home
      </Link>
    </div>
  );
}
