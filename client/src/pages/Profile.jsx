import { useEffect, useState } from "react";
import {
  CircleUserRound,
  Laptop,
  LogOut,
  Monitor,
  Smartphone,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  getProfile,
  getSessions,
  terminateOtherSessions,
  terminateSession,
} from "../api/profileApi";
import { useAuth } from "../hooks/useAuth";

function formatDate(value) {
  if (!value) return "Unknown";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function relativeTime(value) {
  if (!value) return "Unknown";
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const divisions = [
    [31536000, "year"],
    [2592000, "month"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  const division = divisions.find(([amount]) => Math.abs(seconds) >= amount);
  return division
    ? formatter.format(Math.round(seconds / division[0]), division[1])
    : formatter.format(seconds, "second");
}

function deviceIcon(session) {
  const text =
    `${session.deviceInfo?.os || ""} ${session.deviceInfo?.deviceName || ""}`.toLowerCase();
  return text.includes("iphone") ||
    text.includes("android") ||
    text.includes("mobile") ? (
    <Smartphone size={19} />
  ) : text.includes("mac") ||
    text.includes("windows") ||
    text.includes("linux") ? (
    <Laptop size={19} />
  ) : (
    <Monitor size={19} />
  );
}

function UserInfoCard({ user }) {
  const fields = [
    ["First name", user.firstName],
    ["Last name", user.lastName],
    ["Email", user.email],
    ["Role", user.role],
    ["Joined", formatDate(user.createdAt)],
  ];
  return (
    <section className="profile-card">
      <div className="card-heading">
        <CircleUserRound size={20} />
        <div>
          <h2>Profile details</h2>
          <p>The account information connected to your workspace.</p>
        </div>
      </div>
      <div className="profile-fields">
        {fields.map(([label, value]) => (
          <div className="profile-field" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <div className="profile-field">
          <span>Email status</span>
          <strong className={user.isEmailVerified ? "verified" : "unverified"}>
            {user.isEmailVerified ? "Verified" : "Not verified"}
          </strong>
        </div>
      </div>
    </section>
  );
}

function SessionCard({ session, onTerminate, terminating }) {
  const deviceName = session.deviceInfo?.deviceName || "Unnamed device";
  const browser = session.deviceInfo?.browser || "Unknown browser";
  const os = session.deviceInfo?.os || "Unknown OS";
  return (
    <article
      className={`session-card ${session.isCurrent ? "is-current" : ""}`}
    >
      <div className="device-icon">{deviceIcon(session)}</div>
      <div className="session-main">
        <div className="session-title">
          <strong>{deviceName}</strong>
          {session.isCurrent && (
            <span className="current-badge">Current session</span>
          )}
        </div>
        <p>
          {browser} on {os}
        </p>
        <div className="session-meta">
          <span>IP {session.deviceInfo?.ipAddress || "Unavailable"}</span>
          <span>Last used {relativeTime(session.lastUsedAt)}</span>
        </div>
      </div>
      <div className="session-dates">
        <span>Created {formatDate(session.createdAt)}</span>
        <span>Expires {formatDate(session.expiresAt)}</span>
      </div>
      {!session.isCurrent && (
        <button
          className="icon-button row-action"
          onClick={() => onTerminate(session)}
          disabled={terminating}
          aria-label={`Terminate ${deviceName}`}
          title="Terminate session"
        >
          <Trash2 size={17} />
        </button>
      )}
    </article>
  );
}

export default function Profile() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [state, setState] = useState({ loading: true, error: "", action: "" });

  async function loadProfile() {
    try {
      setState((current) => ({ ...current, loading: true, error: "" }));
      const [profile, activeSessions] = await Promise.all([
        getProfile(),
        getSessions(),
      ]);
      setUser(profile);
      setSessions(activeSessions);
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    } finally {
      setState((current) => ({ ...current, loading: false }));
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleTerminate(session) {
    if (
      !window.confirm(
        `Terminate the session on ${session.deviceInfo?.deviceName || "this device"}?`,
      )
    )
      return;
    try {
      setState((current) => ({
        ...current,
        action: session.sessionId,
        error: "",
      }));
      await terminateSession(session.sessionId);
      setSessions((current) =>
        current.filter((item) => item.sessionId !== session.sessionId),
      );
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    } finally {
      setState((current) => ({ ...current, action: "" }));
    }
  }

  async function handleTerminateOthers() {
    if (!window.confirm("Terminate all other active sessions?")) return;
    try {
      setState((current) => ({ ...current, action: "all", error: "" }));
      await terminateOtherSessions();
      setSessions((current) => current.filter((session) => session.isCurrent));
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    } finally {
      setState((current) => ({ ...current, action: "" }));
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  if (state.loading)
    return (
      <div className="page-loader">
        <span />
        Loading your profile...
      </div>
    );
  return (
    <main className="profile-page">
      <header className="topbar">
        <Link className="brand-mark dark" to="/">
          <span>✦</span> NORTHSTAR
        </Link>
        <div className="topbar-actions">
          <button className="quiet-button" onClick={handleLogout}>
            <LogOut size={15} /> Log out
          </button>
        </div>
      </header>
      <div className="profile-content">
        <div className="profile-intro">
          <div>
            <p className="eyebrow">Account / profile</p>
            <h1>Your profile</h1>
            <p className="muted">
              Keep your details and account access in view.
            </p>
          </div>
          <div className="profile-security">
            <ShieldCheck size={17} /> Protected account
          </div>
        </div>
        {state.error && (
          <div className="form-error profile-error">
            {state.error}{" "}
            <button className="text-button" onClick={loadProfile}>
              Try again
            </button>
          </div>
        )}
        {user && <UserInfoCard user={user} />}
        <section className="sessions-section profile-sessions">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Access control</p>
              <h2>
                Active sessions <span>{sessions.length}</span>
              </h2>
            </div>
            {sessions.some((session) => !session.isCurrent) && (
              <button
                className="quiet-button"
                onClick={handleTerminateOthers}
                disabled={state.action === "all"}
              >
                {state.action === "all"
                  ? "Terminating..."
                  : "Terminate all others"}
              </button>
            )}
          </div>
          <div className="profile-session-list">
            {sessions.length ? (
              sessions.map((session) => (
                <SessionCard
                  key={session.sessionId}
                  session={session}
                  onTerminate={handleTerminate}
                  terminating={state.action === session.sessionId}
                />
              ))
            ) : (
              <div className="empty-state">No active sessions found.</div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
