import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Copy, Home, Info, LogOut } from "lucide-react";
import { LanguageToggle } from "../data/i18n";

/* -------------------------------------------------------------------------- */
/*  PALETTE                                                                   */
/*  Jet black #0B0B0B · Charcoal #2C2C2C · Off-white #F5F5F5 · Gold #D4AF37   */
/*  Silver #BDBDBD · Neutral gray #8A8A8A · Deep gold #8A6B14 (text on light) */
/* -------------------------------------------------------------------------- */

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2";
export const focusRingDark =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0B]";
export const interactive = `transition-all duration-200 ${focusRing}`;
export const interactiveDark = `transition-all duration-200 ${focusRingDark}`;

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";
export const primaryButton = `${buttonBase} bg-[#0B0B0B] text-white hover:bg-[#2C2C2C] ${interactive}`;
export const outlineButton = `${buttonBase} border border-[#8A8A8A] bg-white text-[#0B0B0B] shadow-none hover:border-[#0B0B0B] ${interactive}`;
export const dangerButton = `${buttonBase} border border-red-300 bg-white text-red-800 shadow-none hover:bg-red-50 ${interactive}`;
export const smallButton =
  "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold";

export const fieldLabel = "mb-1.5 block text-sm font-semibold text-[#0B0B0B]";
const fieldShell =
  "flex gap-3 rounded-xl border bg-white px-3.5 py-3 transition-all duration-200 focus-within:ring-2";
const fieldOk =
  "border-[#8A8A8A] focus-within:border-[#0B0B0B] focus-within:ring-[#D4AF37]/50";
const fieldBad = "border-red-600 focus-within:ring-red-600/20";
export const inputClass =
  "w-full min-w-0 bg-transparent text-sm text-[#0B0B0B] outline-none placeholder:text-[#6B6B6B] disabled:opacity-60";

export const card = "rounded-2xl border border-black/10 bg-white p-6 shadow-sm";

/* -------------------------------------------------------------------------- */
/*  DATES AND MONEY                                                           */
/* -------------------------------------------------------------------------- */

const pad = (value) => String(value).padStart(2, "0");

export const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const monthKey = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

export const addMonths = (key, count) => {
  const [year, month] = key.split("-").map(Number);
  return monthKey(new Date(year, month - 1 + count, 1));
};

export const monthLabel = (key) => {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
};

export const formatDate = (iso) => {
  if (!iso) return "";
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/** Where each role lands after login / from the header. */
export const panelPath = (role) =>
  role === "bhadawal" ? "#/bhadawal" : role === "owner" ? "#/gharpeti" : "#/";

export const roleLabel = (role) =>
  ({ bhadawal: "Bhadawal", owner: "Gharpeti", admin: "Admin" })[role] || role;

/* -------------------------------------------------------------------------- */
/*  IMAGES                                                                    */
/* -------------------------------------------------------------------------- */

/** Reads an image, scales it down and returns a compact JPEG data URL. */
export const imageToDataUrl = (file, { maxSize = 1000, quality = 0.82 } = {}) =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Choose an image file (JPG or PNG)."));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("That image is larger than 8 MB. Choose a smaller one."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("We couldn't read that file."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("We couldn't open that image."));
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

/* -------------------------------------------------------------------------- */
/*  SMALL COMPONENTS                                                          */
/* -------------------------------------------------------------------------- */

export function Logo({ onDark = true }) {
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

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700">
      <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

/** Label + (optional icon) + input/textarea/select + hint + error. */
export function TextField({
  id,
  label,
  hint,
  error,
  optional = false,
  as: Tag = "input",
  icon: Icon,
  className = "",
  children,
  ...props
}) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <label htmlFor={id} className={fieldLabel}>
        {label}
        {optional && <span className="ml-1.5 font-normal text-[#4A4A4A]">(optional)</span>}
      </label>
      <div
        className={`${fieldShell} ${error ? fieldBad : fieldOk} ${
          Tag === "textarea" ? "items-start" : "items-center"
        }`}
      >
        {Icon && <Icon size={18} className="mt-0.5 shrink-0 text-[#4A4A4A]" aria-hidden="true" />}
        <Tag
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`${inputClass} ${Tag === "textarea" ? "resize-none" : ""}`}
          {...props}
        >
          {children}
        </Tag>
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-[#4A4A4A]">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

const alertTones = {
  error: { box: "border-red-200 bg-red-50 text-red-900", icon: "text-red-700", Icon: AlertCircle },
  info: { box: "border-black/10 bg-[#F5F5F5] text-[#2C2C2C]", icon: "text-[#4A4A4A]", Icon: Info },
  notice: {
    box: "border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#0B0B0B]",
    icon: "text-[#8A6B14]",
    Icon: Info,
  },
  success: { box: "border-black/10 bg-[#F5F5F5] text-[#0B0B0B]", icon: "text-[#8A6B14]", Icon: CheckCircle2 },
};

export function Alert({ tone = "info", title, children, className = "" }) {
  const { box, icon, Icon } = alertTones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${box} ${className}`}
    >
      <Icon size={19} className={`mt-0.5 shrink-0 ${icon}`} aria-hidden="true" />
      <div className="min-w-0 leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    pending: "bg-[#D4AF37]/15 text-[#6B520E]",
    confirmed: "bg-[#0B0B0B] text-white",
    rejected: "bg-red-50 text-red-800",
    active: "bg-[#0B0B0B] text-[#D4AF37]",
    ended: "bg-[#E5E5E5] text-[#2C2C2C]",
    available: "bg-[#F5F5F5] text-[#2C2C2C] border border-black/10",
    booked: "bg-[#0B0B0B] text-[#D4AF37]",
  };
  const labels = {
    pending: "Waiting for owner",
    confirmed: "Confirmed",
    rejected: "Rejected",
    active: "Active",
    ended: "Ended",
    available: "Available",
    booked: "Booked",
  };
  return (
    <span className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

export function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable: the value stays visible to copy by hand */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className={`${smallButton} border border-[#8A8A8A] bg-white text-[#0B0B0B] hover:border-[#0B0B0B] ${interactive}`}
    >
      <Copy size={13} aria-hidden="true" />
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/** Visually hidden file input with a button-styled label. */
export function FilePicker({ id, label, onFiles, multiple = false, disabled = false }) {
  return (
    <div className="relative inline-block">
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          onFiles(Array.from(event.target.files || []));
          event.target.value = "";
        }}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className={`${outlineButton} cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-[#0B0B0B] peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60`}
      >
        {label}
      </label>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  PANEL LAYOUT (shared by both dashboards and the listing form)             */
/* -------------------------------------------------------------------------- */

export function PanelLayout({ user, onLogout, title, subtitle, actions, children }) {
  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#0B0B0B] antialiased">
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-lg bg-white px-4 py-2 text-sm font-semibold shadow-md focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B0B0B]/95 backdrop-blur">
        <nav
          aria-label="Primary"
          className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
        >
          <Logo />
          <div className="flex items-center gap-2 sm:gap-4">
            <LanguageToggle dark />
            <a
              href="#/"
              className={`hidden rounded-md px-2 py-1 text-sm font-medium text-[#BDBDBD] hover:text-[#D4AF37] sm:block ${interactiveDark}`}
            >
              Browse rentals
            </a>
            <span className="hidden max-w-[200px] truncate text-sm text-[#BDBDBD] md:block">
              {user.email}
            </span>
            <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-xs font-semibold text-[#D4AF37]">
              {roleLabel(user.role)}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-white hover:text-[#D4AF37] ${interactiveDark}`}
            >
              <LogOut size={16} aria-hidden="true" />
              Log out
            </button>
          </div>
        </nav>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0B0B0B]">{title}</h1>
            {subtitle && (
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#4A4A4A]">{subtitle}</p>
            )}
          </div>
          {actions}
        </div>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}

export function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B0B0B] text-[#D4AF37]">
        <Icon size={21} aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl font-bold tracking-tight text-[#0B0B0B]">{value}</p>
        <p className="text-sm text-[#4A4A4A]">{label}</p>
      </div>
    </div>
  );
}