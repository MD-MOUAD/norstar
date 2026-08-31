import { ArrowRight, LogIn, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Home() {
  const { isLoading, isAuthenticated, user } = useAuth();

  if (isLoading) {
    return (
      <div className="page-loader">
        <span />
        Checking your session...
      </div>
    );
  }

  return (
    <main className="home-page">
      <nav className="home-nav">
        <Link className="brand-mark dark" to="/">
          <span>✦</span> NORTHSTAR
        </Link>
        <span className="status-dot">Private workspace</span>
      </nav>
      <section className="home-content">
        <p className="eyebrow">A calmer way to work</p>
        <h1>
          Make room for
          <br />
          <em>what matters.</em>
        </h1>
        <p className="home-copy">
          {isAuthenticated
            ? `Welcome back${user?.firstName ? `, ${user.firstName}` : ""}. Your workspace is ready.`
            : "One focused home for your work, your people, and the momentum you are building together."}
        </p>
        <div className="home-actions">
          {isAuthenticated ? (
            <Link className="primary-button home-primary" to="/profile">
              Go to Profile <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link className="primary-button home-primary" to="/login">
                Login <LogIn size={17} />
              </Link>
              <Link className="outline-button" to="/register">
                Register <UserPlus size={16} />
              </Link>
            </>
          )}
        </div>
      </section>
      <footer className="home-footer">
        NORTHSTAR / FOCUSED WORK, CLEARLY HELD
      </footer>
    </main>
  );
}
