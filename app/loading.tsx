export default function Loading() {
  return (
    <main
      className="wrap standalone-empty"
      aria-busy="true"
      aria-label="Loading NEARMAXX"
    >
      <p className="sr-only" role="status">
        Loading page
      </p>
      <div className="skeleton-title" />
      <div className="pro-grid top-gap">
        {[1, 2, 3].map((value) => (
          <div key={value} className="skeleton-card" />
        ))}
      </div>
    </main>
  );
}
