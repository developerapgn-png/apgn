export default function UnderDevelopment() {
  return (
    <div className="site-under-dev" role="dialog" aria-modal="true" aria-labelledby="site-under-dev-title">
      <div className="site-under-dev-copy">
        <div className="site-under-dev-panel">
          <h1 id="site-under-dev-title">Site under maintenance</h1>
          <p className="site-under-dev-note">Check back later</p>
        </div>
      </div>
    </div>
  );
}
