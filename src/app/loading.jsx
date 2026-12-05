export default function Loading() {
  return <div className="app-shell loading-shell" role="status" aria-live="polite">
    <div className="loading-brand">WIBUDESU<span>.</span></div>
    <div className="loading-track"><i/></div>
    <p>Memuat konten...</p>
    <span className="sr-only">Sedang memuat halaman</span>
  </div>;
}