import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function AuthLayout({
  storyEyebrow,
  storyTitle,
  storyDescription,
  panelEyebrow,
  panelTitle,
  panelDescription,
  children,
  step = 1,
}) {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="page-loader">
        <span />
        Checking your session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/" className="brand-mark">
          <span>✦</span> NORTHSTAR
        </Link>
        <div className="story-copy">
          <p className="eyebrow">{storyEyebrow}</p>
          <h1>{storyTitle}</h1>
          <p>{storyDescription}</p>
        </div>
        <div className="story-footer">
          <span>01</span>
          <div className="progress">
            <i className={step === 2 ? "step-2" : ""} />
          </div>
          <span>02</span>
          <span className="footer-label">A calmer way to work</span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="mobile-brand">
          <span>✦</span> NORTHSTAR
        </div>
        <div className="auth-card">
          <div className="panel-heading">
            <p className="eyebrow">{panelEyebrow}</p>
            <h2>{panelTitle}</h2>
            <p>{panelDescription}</p>
          </div>
          {children}
        </div>
        <p className="legal">
          By continuing, you agree to our <a href="#terms">Terms</a> and{" "}
          <a href="#privacy">Privacy Policy</a>.
        </p>
      </section>
    </main>
  );
}
