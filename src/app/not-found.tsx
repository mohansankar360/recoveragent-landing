export default function NotFound() {
  return (
    <main data-not-found style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <h1 style={{ margin: '0 20px 0 0', padding: '0 23px 0 0', borderRight: '1px solid rgba(0,0,0,.3)', fontSize: 24, fontWeight: 500 }}>404</h1>
        <p style={{ margin: 0, fontSize: 14 }}>This page could not be found.</p>
      </div>
    </main>
  );
}
