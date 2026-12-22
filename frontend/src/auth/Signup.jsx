import React, { useId, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  Loader2,
  Lock,
  Mail,
  Phone,
  Search,
  User,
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

// Keep these ids and labels in sync with Login.jsx.
// Admin accounts are not self-service, so only two roles can sign up.
const ROLES = [
  {
    id: "bhadawal",
    label: "Bhadawal",
    blurb: "Find and save homes",
    icon: Search,
    heading: "Create your bhadawal account",
    subheading: "Save homes you like and contact owners directly.",
    panelTitle: "Start your home search the easy way.",
    panelText:
      "Save listings, compare rents and message owners without the middlemen.",
    phoneRequired: false,
  },
  {
    id: "owner",
    label: "Gharpeti",
    blurb: "List and manage homes",
    icon: Building2,
    heading: "Create your owner account",
    subheading: "List your rooms, flats or houses and hear from bhadawal.",
    panelTitle: "Fill your empty room faster.",
    panelText:
      "Create a listing in minutes and reach people who are actively searching.",
    phoneRequired: true,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Nepali mobile numbers: 10 digits starting 97 or 98 (optional +977 prefix).
const PHONE_PATTERN = /^9[78]\d{8}$/;
const MIN_PASSWORD_LENGTH = 8;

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
const inputClass =
  "w-full min-w-0 bg-transparent text-sm text-[#0B0B0B] outline-none placeholder:text-[#6B6B6B] disabled:opacity-60";

const normalisePhone = (value) =>
  value.replace(/[\s-]/g, "").replace(/^\+977/, "");

/**
 * Stand-in for your real signup request. Replace the body with a fetch() to
 * your API and throw an Error with a readable message on failure, e.g.
 *   if (res.status === 409) throw new Error("An account with this email already exists.");
 */
const signupRequest = (account) =>
  new Promise((resolve) => {
    window.setTimeout(
      () =>
        resolve({
          email: account.email,
          role: account.role,
          password: account.password,
        }),
      1000
    );
  });

/** Returns { score: 0-4, label } for the password strength meter. */
const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: "" };
  let score = 0;
  if (password.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] };
};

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
      <legend className={fieldLabel}>I want to join as</legend>
      <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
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

/** Label + icon + input + error, so each field below stays short. */
function TextField({
  id,
  label,
  hint,
  icon: Icon,
  error,
  disabled,
  optional = false,
  trailing,
  ...inputProps
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
        {optional && <span className="ml-1.5 font-normal text-[#4A4A4A]">(optional)</span>}
      </label>
      <div className={`${fieldShell} ${error ? fieldBad : fieldOk}`}>
        <Icon size={18} className="shrink-0 text-[#4A4A4A]" aria-hidden="true" />
        <input
          id={id}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={inputClass}
          {...inputProps}
        />
        {trailing}
      </div>
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-xs text-[#4A4A4A]">
          {hint}
        </p>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

function PasswordToggle({ visible, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      aria-pressed={visible}
      className={`rounded-md p-1 text-[#4A4A4A] hover:text-[#0B0B0B] ${interactive}`}
    >
      {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
    </button>
  );
}

function StrengthMeter({ password }) {
  const { score, label } = useMemo(() => getPasswordStrength(password), [password]);
  if (!password) return null;

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
              score >= segment
                ? score === 4
                  ? "bg-[#D4AF37]"
                  : "bg-[#0B0B0B]"
                : "bg-[#E0E0E0]"
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-[#4A4A4A]">Password strength: {label}</p>
    </div>
  );
}

function SuccessCard({ email, roleLabel }) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-black/10 bg-[#F5F5F5] p-8 text-center shadow-sm"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0B0B0B] text-[#D4AF37] shadow-sm">
        <CheckCircle2 size={28} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#0B0B0B]">
        Your account is ready
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#2C2C2C]">
        We've created your {roleLabel.toLowerCase()} account for{" "}
        <span className="font-semibold">{email}</span>. Log in to get started.
      </p>
      <a
        href="#/login"
        className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B0B0B] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2C2C2C] ${interactive}`}
      >
        Go to log in
        <ArrowRight size={17} className="text-[#D4AF37]" aria-hidden="true" />
      </a>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAGE                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Props (all optional):
 *  - onSignup({ email, role }): called after a successful signup
 *  - loginHref: where the "Log in" link points
 */
export default function Signup({ onSignup, loginHref = "#/login" }) {
  const [role, setRole] = useState(ROLES[0].id);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);

  const ids = {
    fullName: useId(),
    email: useId(),
    phone: useId(),
    password: useId(),
    confirmPassword: useId(),
    terms: useId(),
  };

  const activeRole = ROLES.find((item) => item.id === role);

  const setField = (name) => (event) => {
    const { value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    // Clear a field's error as soon as the person starts fixing it.
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setFormError("");
    setErrors({});
  };

  const validate = () => {
    const next = {};
    const phone = normalisePhone(form.phone);

    if (!form.fullName.trim()) next.fullName = "Enter your full name.";

    if (!form.email.trim()) next.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(form.email.trim()))
      next.email = "Enter a valid email, like name@example.com.";

    if (!phone) {
      if (activeRole.phoneRequired)
        next.phone = "Enter your mobile number so bhadawal can reach you.";
    } else if (!PHONE_PATTERN.test(phone)) {
      next.phone = "Enter a 10-digit mobile number, like 98XXXXXXXX.";
    }

    if (!form.password) next.password = "Create a password.";
    else if (form.password.length < MIN_PASSWORD_LENGTH)
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;

    if (!form.confirmPassword) next.confirmPassword = "Re-enter your password.";
    else if (form.confirmPassword !== form.password)
      next.confirmPassword = "Passwords don't match.";

    if (!acceptedTerms) next.terms = "Accept the terms to create your account.";

    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validate();
    setErrors(nextErrors);

    const order = ["fullName", "email", "phone", "password", "confirmPassword", "terms"];
    const firstInvalid = order.find((name) => nextErrors[name]);
    if (firstInvalid) {
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const user = await signupRequest({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: normalisePhone(form.phone),
        password: form.password,
        role,
      });
      setCreatedUser(user);
      onSignup?.(user);
    } catch (error) {
      setFormError(
        error?.message || "We couldn't create your account. Please try again."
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
          {createdUser ? (
            <SuccessCard email={createdUser.email} roleLabel={activeRole.label} />
          ) : (
            <>
              <h1 className="text-3xl font-bold tracking-tight text-[#0B0B0B] sm:text-4xl">
                {activeRole.heading}
              </h1>
              <p className="mt-2 text-base leading-relaxed text-[#4A4A4A]">
                {activeRole.subheading}
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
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
                    <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-700" aria-hidden="true" />
                    <p>{formError}</p>
                  </div>
                )}

                <TextField
                  id={ids.fullName}
                  label="Full name"
                  icon={User}
                  type="text"
                  autoComplete="name"
                  placeholder="As it appears on your ID"
                  value={form.fullName}
                  onChange={setField("fullName")}
                  disabled={submitting}
                  error={errors.fullName}
                />

                <TextField
                  id={ids.email}
                  label="Email address"
                  icon={Mail}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={setField("email")}
                  disabled={submitting}
                  error={errors.email}
                />

                <TextField
                  id={ids.phone}
                  label="Mobile number"
                  icon={Phone}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="98XXXXXXXX"
                  hint={
                    activeRole.phoneRequired
                      ? "Bhadawal will use this number to contact you."
                      : undefined
                  }
                  optional={!activeRole.phoneRequired}
                  value={form.phone}
                  onChange={setField("phone")}
                  disabled={submitting}
                  error={errors.phone}
                />

                <div>
                  <TextField
                    id={ids.password}
                    label="Password"
                    icon={Lock}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                    value={form.password}
                    onChange={setField("password")}
                    disabled={submitting}
                    error={errors.password}
                    trailing={
                      <PasswordToggle
                        visible={showPassword}
                        onToggle={() => setShowPassword((previous) => !previous)}
                      />
                    }
                  />
                  <StrengthMeter password={form.password} />
                </div>

                <TextField
                  id={ids.confirmPassword}
                  label="Confirm password"
                  icon={Lock}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={setField("confirmPassword")}
                  disabled={submitting}
                  error={errors.confirmPassword}
                />

                {/* Terms */}
                <div>
                  <label htmlFor={ids.terms} className="flex cursor-pointer items-start gap-3 text-sm text-[#2C2C2C]">
                    <input
                      id={ids.terms}
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => {
                        setAcceptedTerms(e.target.checked);
                        if (errors.terms) setErrors((previous) => ({ ...previous, terms: undefined }));
                      }}
                      disabled={submitting}
                      aria-invalid={Boolean(errors.terms)}
                      aria-describedby={errors.terms ? `${ids.terms}-error` : undefined}
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 rounded border-[#8A8A8A] accent-[#0B0B0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2"
                    />
                    <span className="leading-relaxed">
                      I agree to the{" "}
                      <a href="#/terms" className={`rounded font-semibold text-[#0B0B0B] underline underline-offset-4 hover:text-[#8A6B14] ${focusRing}`}>
                        Terms of Service
                      </a>{" "}
                      and{" "}
                      <a href="#/privacy" className={`rounded font-semibold text-[#0B0B0B] underline underline-offset-4 hover:text-[#8A6B14] ${focusRing}`}>
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>
                  <FieldError id={`${ids.terms}-error`}>{errors.terms}</FieldError>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B0B0B] px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2C2C2C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 ${interactive}`}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                      Creating your account…
                    </>
                  ) : (
                    <>
                      Create {activeRole.label.toLowerCase()} account
                      <ArrowRight size={17} className="text-[#D4AF37]" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-[#4A4A4A]">
                Already have an account?{" "}
                <a
                  href={loginHref}
                  className={`rounded-md font-semibold text-[#0B0B0B] underline underline-offset-4 hover:text-[#8A6B14] ${interactive}`}
                >
                  Log in
                </a>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}