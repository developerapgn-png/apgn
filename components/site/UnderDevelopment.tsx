export default function UnderDevelopment() {
  return (
    <div className="site-under-dev" role="dialog" aria-modal="true" aria-labelledby="site-under-dev-title">
      <span className="site-under-dev-arm site-under-dev-arm-a" aria-hidden />
      <span className="site-under-dev-arm site-under-dev-arm-b" aria-hidden />
      <div className="site-under-dev-copy">
        <div className="site-under-dev-panel">
          <p className="site-under-dev-brand">Anupam Properties</p>
          <h1 id="site-under-dev-title">Site under development</h1>
        </div>
      </div>
    </div>
  );
}
