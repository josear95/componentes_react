/**
 * Contenedor visual reutilizable para las pantallas de acceso y registro.
 */
export function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-wrapper">
      <section className="auth-card" aria-labelledby="auth-card-title">
        <header className="auth-header">
          <span className="auth-brand">GESCOMIN</span>
          <h1 id="auth-card-title" className="auth-title">
            {title}
          </h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        </header>

        {children}
      </section>
    </main>
  );
}
