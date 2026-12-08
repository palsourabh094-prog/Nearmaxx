import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="wrap standalone-empty">
      <h1>Page unavailable</h1>
      <p>This page may have moved.</p>
      <Link className="btn primary" href="/explore">
        Explore services
      </Link>
    </main>
  );
}
