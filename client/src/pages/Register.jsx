import { useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";

export default function Register() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const update = (event) =>
    setFormData({ ...formData, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    console.log({ formData });
  };
  return (
    <AuthLayout
      storyEyebrow="Start with clarity"
      storyTitle={
        <>
          Make space for
          <br />
          <em>what matters.</em>
        </>
      }
      storyDescription="One focused home for your work, your people, and the momentum you are building together."
      panelEyebrow="Create account"
      panelTitle="Sign up"
      panelDescription="Enter your details to get started."
      step={2}
    >
      <form className="auth-form" onSubmit={submit}>
        <div className="name-fields">
          <div className="field">
            <label htmlFor="firstName">First name</label>
            <div className="input-wrap">
              <UserRound size={17} />
              <input
                id="firstName"
                name="firstName"
                placeholder="Ada"
                value={formData.firstName}
                onChange={update}
                required
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="lastName">Last name</label>
            <div className="input-wrap">
              <input
                id="lastName"
                name="lastName"
                placeholder="Lovelace"
                value={formData.lastName}
                onChange={update}
                required
              />
            </div>
          </div>
        </div>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <div className="input-wrap">
            <Mail size={17} />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={update}
              required
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="password">Create a password</label>
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              minLength="8"
              value={formData.password}
              onChange={update}
              required
            />
            <button
              type="button"
              className="icon-button"
              aria-label="Toggle password visibility"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <p className="field-hint">
            <Check size={14} /> Use 8+ characters for a stronger password
          </p>
        </div>
        <button className="primary-button">
          Create account <ArrowRight size={18} />
        </button>
        <p className="form-note">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
