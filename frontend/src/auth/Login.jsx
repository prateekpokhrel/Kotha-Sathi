import React, { useId, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Home,
  Loader2,
  Lock,
  Mail,
  Search,
  ShieldCheck,
} from "lucide-react";
import { LanguageToggle } from "../data/i18n";

/* -------------------------------------------------------------------------- */
/*  PALETTE                                                                   */
/*  Jet black #0B0B0B · Charcoal #2C2C2C · Off-white #F5F5F5 · Gold #D4AF37   */
/*  Silver #BDBDBD · Neutral gray #8A8A8A · Deep gold #8A6B14 (text on light) */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*  CONFIG                                                                    */
/* -------------------------------------------------------------------------- */

// The three account types. Edit `label` / `blurb` to match your final role
// names; `id` is what you send to your backend.
const ROLES = [
  {
    id: "bhadawal",
    label: "Bhadawal",
    blurb: "Find and save homes",
    icon: Search,
    heading: "Welcome back",
    subheading: "Log in to continue your home search.",
    panelTitle: "Your next home is a few taps away.",
    panelText:
      "Pick up where you left off: saved homes, new listings and owner replies.",
  },
  {
    id: "owner",
    label: "Gharpeti",
    blurb: "List and manage homes",
    icon: Building2,
    heading: "Welcome back, owner",
    subheading: "Log in to manage your listings and enquiries.",
    panelTitle: "Keep your listings in front of the right people.",
    panelText:
      "Update rents, add photos and reply to bhadawal from one place.",
  },
  {
    id: "admin",
    label: "Admin",
    blurb: "Review and moderate",
    icon: ShieldCheck,
    heading: "Admin login",
    subheading: "Log in to review listings and manage users.",
    panelTitle: "Keep KothaSathi safe and trustworthy.",
    panelText:
      "Approve listings, handle reports and look after the community.",
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2";
const focusRingDark =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0B]";
const interactive = `transition-all duration-200 ${focusRing}`;
const fieldLabel = "mb-1.5 block text-sm font-semibold text-[#0B0B0B]";
const fieldShell =
  "flex items-center gap-3 rounded-xl border bg-white px-3.5 py-3 transition-all duration-200 focus-within:ring-2";
const fieldOk =
  "border-[#8A8A8A] focus-within:border-[#0B0B0B] focus-within:ring-[#D4AF37]/50";
const fieldBad = "border-red-600 focus-within:ring-red-600/20";

/**
 * Stand-in for your real login request. Replace the body with a fetch() to
 * your API and throw an Error with a readable message when it fails, e.g.
 *   if (!res.ok) throw new Error("Incorrect email or password.");
 */
const loginRequest = ({ email, role }) =>
  new Promise((resolve) => {
    window.setTimeout(() => resolve({ email, role }), 900);
  });

/* -------------------------------------------------------------------------- */
/*  PIECES                                                                    */
/* -------------------------------------------------------------------------- */

// `onDark` is true on the black side panel, false on the white form side.
function Logo({ onDark = false }) {
  return (
    <a
      href="#/"
      aria-label="KothaSathi home"
      className={`inline-flex items-center gap-2.5 rounded-lg ${
        onDark ? focusRingDark : focusRing
      }`}
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${
          onDark ? "bg-[#D4AF37] text-[#0B0B0B]" : "bg-[#0B0B0B] text-[#D4AF37]"
        }`}
      >
        <Home size={21} aria-hidden="true" />
      </span>
      <span
        className={`text-xl font-bold tracking-tight ${
          onDark ? "text-white" : "text-[#0B0B0B]"
        }`}
      >
        Kotha
        <span className={onDark ? "text-[#D4AF37]" : "text-[#8A6B14]"}>Sathi</span>
      </span>
    </a>
  );
}

function RoleSelector({ value, onChange, disabled }) {
  const groupId = useId();

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className={fieldLabel}>I'm logging in as</legend>
      <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
        {ROLES.map((role) => {
          const Icon = role.icon;
          const selected = value === role.id;
          return (
            <label key={role.id} className="relative block cursor-pointer">
              <input
                type="radio"
                name={groupId}
                value={role.id}
                checked={selected}
                onChange={() => onChange(role.id)}
                className="peer sr-only"
              />
              <span
                className={`flex h-full flex-col gap-2 rounded-xl border p-3.5 transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#D4AF37] peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60 ${
                  selected
                    ? "border-[#0B0B0B] bg-[#0B0B0B] shadow-md"
                    : "border-[#8A8A8A]/60 bg-white hover:border-[#0B0B0B]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    selected ? "bg-white/10 text-[#D4AF37]" : "bg-[#F5F5F5] text-[#0B0B0B]"
                  }`}
                >
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span>
                  <span
                    className={`block text-sm font-semibold ${
                      selected ? "text-white" : "text-[#0B0B0B]"
                    }`}
                  >
                    {role.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-xs leading-snug ${
                      selected ? "text-[#BDBDBD]" : "text-[#4A4A4A]"
                    }`}
                  >
                    {role.blurb}
                  </span>
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700">
      <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAGE                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Props (all optional):
 *  - onLogin({ email, role }): called after a successful login
 *  - signupHref: where the "Create an account" link points
 */
export default function Login({
  onLogin,
  authenticate,
  signupHref = "#/signup",
}) {
  const [role, setRole] = useState(ROLES[0].id);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const emailId = useId();
  const passwordId = useId();
  const emailErrorId = `${emailId}-error`;
  const passwordErrorId = `${passwordId}-error`;

  const activeRole = ROLES.find((item) => item.id === role);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(email.trim()))
      next.email = "Enter a valid email, like name@example.com.";
    if (!password) next.password = "Enter your password.";
    return next;
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      // Move focus to the first field that needs attention.
      document.getElementById(nextErrors.email ? emailId : passwordId)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const user = authenticate
        ? await authenticate({ email: email.trim(), password, role })
        : await loginRequest({ email: email.trim(), password, role });
      onLogin?.(user);
    } catch (error) {
      setFormError(
        error?.message || "We couldn't log you in. Check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0B0B0B] antialiased lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Side panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-[#0B0B0B] text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(212,175,55,0.18),transparent_40%)]"
        />
        <div className="relative">
          <Logo onDark />
        </div>

        <div className="relative max-w-md" aria-live="polite">
          <span className="block h-1 w-12 rounded-full bg-[#D4AF37]" aria-hidden="true" />
          <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight">
            {activeRole.panelTitle}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#BDBDBD]">
            {activeRole.panelText}
          </p>
        </div>

        <p className="relative text-sm text-[#BDBDBD]">
          Rooms, flats and houses across Nepal.
        </p>
      </aside>

      {/* Form */}
      <main className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:min-h-0 lg:px-14">
        <div className="flex items-center justify-between">
          <div className="lg:invisible">
            <Logo />
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <a
              href="#/"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-[#4A4A4A] hover:text-[#0B0B0B] ${interactive}`}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to home
            </a>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-bold tracking-tight text-[#0B0B0B] sm:text-4xl">
            {activeRole.heading}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#4A4A4A]">
            {activeRole.subheading}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
            <RoleSelector
              value={role}
              onChange={handleRoleChange}
              disabled={submitting}
            />

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
              >
                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0 text-red-700"
                  aria-hidden="true"
                />
                <p>{formError}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor={emailId} className={fieldLabel}>
                Email address
              </label>
              <div className={`${fieldShell} ${errors.email ? fieldBad : fieldOk}`}>
                <Mail size={18} className="shrink-0 text-[#4A4A4A]" aria-hidden="true" />
                <input
                  id={emailId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? emailErrorId : undefined}
                  className="w-full min-w-0 bg-transparent text-sm text-[#0B0B0B] outline-none placeholder:text-[#6B6B6B] disabled:opacity-60"
                />
              </div>
              <FieldError id={emailErrorId}>{errors.email}</FieldError>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor={passwordId} className={fieldLabel}>
                  Password
                </label>
                <a
                  href="#/forgot-password"
                  className={`mb-1.5 rounded-md text-sm font-semibold text-[#0B0B0B] underline-offset-4 hover:underline ${interactive}`}
                >
                  Forgot password?
                </a>
              </div>
              <div className={`${fieldShell} ${errors.password ? fieldBad : fieldOk}`}>
                <Lock size={18} className="shrink-0 text-[#4A4A4A]" aria-hidden="true" />
                <input
                  id={passwordId}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? passwordErrorId : undefined}
                  className="w-full min-w-0 bg-transparent text-sm text-[#0B0B0B] outline-none placeholder:text-[#6B6B6B] disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className={`rounded-md p-1 text-[#4A4A4A] hover:text-[#0B0B0B] ${interactive}`}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
              <FieldError id={passwordErrorId}>{errors.password}</FieldError>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B0B0B] px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2C2C2C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 ${interactive}`}
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Logging in…
                </>
              ) : (
                <>
                  Log in as {activeRole.label.toLowerCase()}
                  <ArrowRight size={17} className="text-[#D4AF37]" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#4A4A4A]">
            {role === "admin" ? (
              "Admin accounts are created by the KothaSathi team."
            ) : (
              <>
                New to KothaSathi?{" "}
                <a
                  href={signupHref}
                  className={`rounded-md font-semibold text-[#0B0B0B] underline underline-offset-4 hover:text-[#8A6B14] ${interactive}`}
                >
                  Create an account
                </a>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}