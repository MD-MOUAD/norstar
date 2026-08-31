import React, { useState } from "react";
import { AuthLayout } from "../components/AuthLayout";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { apiClient } from "../api/apiClient";
import { API_URL } from "../api/config";
import { setAccessToken } from "../auth/tokenManager";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ loading: false, error: "" });

  const [formData, setFormData] = useState({ email: "", password: "" });
  const submit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: "" });
    try {
      const response = await fetch(API_URL + "/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setAccessToken(data.data.setAccessToken);
      window.location.href = "/profile";
    } catch (error) {
      setStatus({
        loading: false,
        error:
          error?.message || "We couldn't sign you in. Please try again later",
      });
    }
  };
  const update = (event) =>
    setFormData({ ...formData, [event.target.name]: event.target.value });
  return (
    <AuthLayout
      storyEyebrow="Welcome back"
      storyTitle={
        <>
          Good to see
          <br />
          <em>you again.</em>
        </>
      }
      StoryDescription="Your workspace is ready when you are. Sign in to pick up exactly where you left off."
      panelEyebrow="Account access"
      panelTitle="Sign in"
      panelDescription="Enter your details to continue."
    >
      <form className="auth-form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <div className="input-wrap">
            <Mail size={17} />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={formData.email}
              onChange={update}
              required
            />
          </div>
        </div>

        <div className="field">
          <div className="label-row">
            <label htmlFor="password">Password</label>
            <button type="button" className="text-button">
              Forgot password?
            </button>
          </div>
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={update}
              required
            />
            <button
              type="button"
              className="icon-button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {status.error && <p className="form-error">{status.error}</p>}
        <button className="primary-button" disabled={status.loading}>
          {status.loading ? (
            "Signing in..."
          ) : (
            <>
              Sign in <ArrowRight size={18} />
            </>
          )}
        </button>
        <p className="form-note">
          New to Northstar? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
