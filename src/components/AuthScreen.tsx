import { useState } from "react";
import { Command, LoaderCircle } from "lucide-react";
import { authService } from "../services/authService";

type Mode = "signIn" | "signUp";

function friendlyAuthError(error: unknown) {
  const message = error instanceof Error ? error.message : "Please try again.";
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials"))
    return "Email or password is incorrect.";
  if (normalized.includes("email not confirmed"))
    return "Confirm your email address before signing in.";
  if (normalized.includes("already registered"))
    return "An account already exists for this email. Try signing in.";
  if (
    normalized.includes("password") &&
    (normalized.includes("weak") || normalized.includes("least"))
  )
    return "Choose a stronger password (at least 8 characters).";
  return message;
}

export function AuthScreen({
  configurationError,
}: {
  configurationError?: string;
}) {
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError("");
    setNotice("");
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signIn") {
        await authService.signIn(email.trim(), password);
      } else {
        const result = await authService.signUp(email.trim(), password);
        if (result.needsEmailConfirmation)
          setNotice(
            "Account created. Check your email for a confirmation link, then sign in.",
          );
      }
    } catch (submitError) {
      setError(friendlyAuthError(submitError));
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark">
            <Command size={18} strokeWidth={2.4} />
          </span>
          <span>devtrack</span>
        </div>
        <span className="eyebrow">YOUR WORKSPACE</span>
        <h1>
          {configurationError
            ? "Connect your workspace"
            : mode === "signIn"
              ? "Welcome back"
              : "Create your account"}
        </h1>
        <p className="auth-intro">
          {configurationError
            ? "Add your Supabase project settings to enable sign in and task storage."
            : mode === "signIn"
              ? "Sign in to pick up where you left off."
              : "Sign up to start organizing your tasks."}
        </p>
        {configurationError ? (
          <div className="auth-message error">
            {configurationError}
            <br />
            <br />
            Copy <code>.env.example</code> to <code>.env.local</code>, add your
            project URL and anon or publishable key, then restart the dev
            server.
          </div>
        ) : (
          <>
            <div className="auth-tabs">
              <button
                className={mode === "signIn" ? "selected" : ""}
                onClick={() => changeMode("signIn")}
                type="button"
              >
                Sign in
              </button>
              <button
                className={mode === "signUp" ? "selected" : ""}
                onClick={() => changeMode("signUp")}
                type="button"
              >
                Create account
              </button>
            </div>
            <form
              className="auth-form"
              onSubmit={(event) => void submit(event)}
            >
              <label className="field">
                Email address
                <input
                  autoComplete="email"
                  type="email"
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="field">
                Password
                <input
                  autoComplete={
                    mode === "signIn" ? "current-password" : "new-password"
                  }
                  type="password"
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              {error && (
                <div className="auth-message error" role="alert">
                  {error}
                </div>
              )}
              {notice && (
                <div className="auth-message success" role="status">
                  {notice}
                </div>
              )}
              <button
                className="button primary auth-submit"
                type="submit"
                disabled={pending}
              >
                {pending ? (
                  <>
                    <LoaderCircle size={15} className="auth-spinner" />
                    Please wait…
                  </>
                ) : mode === "signIn" ? (
                  "Sign in"
                ) : (
                  "Create account"
                )}
              </button>
            </form>
          </>
        )}
      </section>
      <p className="auth-footer">Private task space, secured by Supabase.</p>
    </main>
  );
}
