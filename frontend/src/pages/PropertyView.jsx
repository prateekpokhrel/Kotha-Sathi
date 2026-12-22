import React, { useEffect, useId, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Home,
  Layers,
  Loader2,
  MapPin,
  Phone,
  Ruler,
  Send,
  Share2,
  ShieldCheck,
  Sofa,
  CalendarCheck,
  Droplets,
  Lock,
  Trash2,
  Wallet,
  Wifi,
  Zap,
} from "lucide-react";
import {
  advanceSummary,
  formatPrice,
  priceRangeLabel,
} from "../data/properties";
import { useData } from "../data/store";
import { Alert, panelPath, todayISO } from "../components/ui";
import { LanguageToggle } from "../data/i18n";

/* -------------------------------------------------------------------------- */
/*  PALETTE                                                                   */
/*  Jet black #0B0B0B · Charcoal #2C2C2C · Off-white #F5F5F5 · Gold #D4AF37   */
/*  Silver #BDBDBD · Neutral gray #8A8A8A · Deep gold #8A6B14 (text on light) */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2";
const focusRingDark =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0B]";
const interactive = `transition-all duration-200 ${focusRing}`;
const interactiveDark = `transition-all duration-200 ${focusRingDark}`;

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";
const primaryButton = `${buttonBase} bg-[#0B0B0B] text-white hover:bg-[#2C2C2C] ${interactive}`;
const outlineButton = `${buttonBase} border border-[#8A8A8A] bg-white text-[#0B0B0B] shadow-none hover:border-[#0B0B0B] ${interactive}`;

const fieldLabel = "mb-1.5 block text-sm font-semibold text-[#0B0B0B]";
const fieldShell =
  "rounded-xl border bg-white px-3.5 py-3 transition-all duration-200 focus-within:ring-2";
const fieldOk =
  "border-[#8A8A8A] focus-within:border-[#0B0B0B] focus-within:ring-[#D4AF37]/50";
const fieldBad = "border-red-600 focus-within:ring-red-600/20";
const inputClass =
  "w-full min-w-0 bg-transparent text-sm text-[#0B0B0B] outline-none placeholder:text-[#6B6B6B] disabled:opacity-60";

// Nepali mobile numbers: 10 digits starting 97 or 98 (optional +977 prefix).
const PHONE_PATTERN = /^9[78]\d{8}$/;
const normalisePhone = (value) => value.replace(/[\s-]/g, "").replace(/^\+977/, "");

/**
 * Stand-in for your real enquiry request. Replace the body with a fetch() and
 * throw an Error with a readable message if it fails.
 */
const sendEnquiry = () =>
  new Promise((resolve) => {
    window.setTimeout(resolve, 900);
  });

/* -------------------------------------------------------------------------- */
/*  SHARED PIECES                                                             */
/* -------------------------------------------------------------------------- */

function Logo() {
  return (
    <a
      href="#/"
      aria-label="KothaSathi home"
      className={`inline-flex items-center gap-2.5 rounded-lg ${focusRingDark}`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37] text-[#0B0B0B] shadow-sm">
        <Home size={21} aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight text-white">
        Kotha<span className="text-[#D4AF37]">Sathi</span>
      </span>
    </a>
  );
}

function PageHeader({ user }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B0B0B]/95 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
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
          {user ? (
            <a
              href={panelPath(user.role)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold text-white hover:text-[#D4AF37] ${interactiveDark}`}
            >
              My panel
            </a>
          ) : (
            <a
              href="#/login"
              className={`rounded-lg px-3 py-2 text-sm font-semibold text-white hover:text-[#D4AF37] ${interactiveDark}`}
            >
              Log in
            </a>
          )}
        </div>
      </nav>
    </header>
  );
}

function PageFooter() {
  return (
    <footer className="bg-[#0B0B0B] text-[#BDBDBD]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm sm:flex-row sm:px-6 lg:px-8">
        <Logo />
        <p className="text-xs text-[#A3A3A3]">
          © {new Date().getFullYear()} KothaSathi. All rights reserved. Made in Nepal.
        </p>
      </div>
    </footer>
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
/*  GALLERY                                                                   */
/* -------------------------------------------------------------------------- */

function Gallery({ title, images }) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState({});
  const total = images.length;

  const go = (direction) => setActive((current) => (current + direction + total) % total);

  const onKeyDown = (event) => {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  };

  if (total === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-2xl border border-black/10 bg-[#E5E5E5] text-[#6B6B6B]">
        <Home size={48} aria-hidden="true" />
        <span className="sr-only">The owner hasn't added photos yet</span>
      </div>
    );
  }

  return (
    <section aria-label={`Photos of ${title}`} onKeyDown={onKeyDown}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 bg-[#E5E5E5] shadow-sm sm:aspect-[16/10]">
        {failed[active] ? (
          <div className="flex h-full w-full items-center justify-center text-[#6B6B6B]">
            <Home size={48} aria-hidden="true" />
            <span className="sr-only">Photo unavailable</span>
          </div>
        ) : (
          <img
            key={images[active]}
            src={images[active]}
            alt={`${title}, photo ${active + 1} of ${total}`}
            onError={() => setFailed((previous) => ({ ...previous, [active]: true }))}
            className="h-full w-full object-cover"
          />
        )}

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className={`absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white p-2.5 shadow-md hover:bg-[#F5F5F5] ${interactive}`}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white p-2.5 shadow-md hover:bg-[#F5F5F5] ${interactive}`}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <p
              className="absolute bottom-3 right-3 rounded-md bg-[#0B0B0B]/85 px-2.5 py-1 text-xs font-semibold text-white"
              aria-live="polite"
            >
              {active + 1} / {total}
            </p>
          </>
        )}
      </div>

      {total > 1 && (
        <ul className="mt-3 grid grid-cols-3 gap-3">
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={active === index}
                className={`block aspect-[4/3] w-full overflow-hidden rounded-xl border-2 bg-[#E5E5E5] ${interactive} ${
                  active === index
                    ? "border-[#0B0B0B]"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  DETAILS                                                                   */
/* -------------------------------------------------------------------------- */

function KeyFacts({ property }) {
  const facts = [
    property.type === "Room"
      ? {
          icon: BedDouble,
          label: "Rooms available",
          value: property.roomCount || 1,
        }
      : { icon: BedDouble, label: "Bedrooms", value: property.beds },
    { icon: Bath, label: "Bathrooms", value: property.baths },
    property.type !== "Room"
      ? {
          icon: Ruler,
          label: "Area",
          value: property.area
            ? `${formatPrice(property.area)} sq ft`
            : "Not specified",
        }
      : null,
    {
      icon: Sofa,
      label: "Furniture given",
      value:
        property.furnitureGiven?.length
          ? property.furnitureGiven.join(", ")
          : property.furnishing || "Not specified",
    },
    { icon: Layers, label: "Floor", value: property.floor },
    { icon: CalendarDays, label: "Available", value: property.availableFrom },
  ].filter(Boolean);

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {facts.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-start gap-3 rounded-xl border border-black/10 bg-white p-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F5] text-[#0B0B0B]">
            <Icon size={19} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-[#4A4A4A]">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-[#0B0B0B]">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

function Section({ title, children }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="border-t border-black/10 pt-8">
      <h2 id={headingId} className="text-xl font-bold tracking-tight text-[#0B0B0B]">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  CONTACT CARD                                                              */
/* -------------------------------------------------------------------------- */

function ContactCard({ property, isFavorite, onToggleFavorite }) {
  const nameId = useId();
  const phoneId = useId();
  const messageId = useId();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    message: `Hi, I'm interested in "${property.title}". Is it still available?`,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState("idle"); // "idle" | "sending" | "sent"
  const [showPhone, setShowPhone] = useState(false);
  const [copied, setCopied] = useState(false);

  const setField = (name) => (event) => {
    const { value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setFormError("We couldn't copy the link. You can copy it from the address bar.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const next = {};
    const phone = normalisePhone(form.phone);
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!phone) next.phone = "Enter your mobile number so the owner can reach you.";
    else if (!PHONE_PATTERN.test(phone))
      next.phone = "Enter a 10-digit mobile number, like 98XXXXXXXX.";
    if (!form.message.trim()) next.message = "Write a short message for the owner.";

    setErrors(next);
    const firstInvalid = ["name", "phone", "message"].find((key) => next[key]);
    if (firstInvalid) {
      document
        .getElementById({ name: nameId, phone: phoneId, message: messageId }[firstInvalid])
        ?.focus();
      return;
    }

    setStatus("sending");
    try {
      await sendEnquiry({ propertyId: property.id, ...form, phone });
      setStatus("sent");
    } catch (error) {
      setStatus("idle");
      setFormError(error?.message || "We couldn't send your message. Please try again.");
    }
  };

  const sending = status === "sending";

  return (
    <aside
      aria-label="Contact the owner"
      className="rounded-2xl border border-black/10 bg-white p-6 shadow-md"
    >
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onToggleFavorite(property.id)}
          aria-pressed={isFavorite}
          className={outlineButton}
        >
          <Heart
            size={17}
            aria-hidden="true"
            className={isFavorite ? "fill-[#0B0B0B] text-[#0B0B0B]" : ""}
          />
          {isFavorite ? "Saved" : "Save home"}
        </button>
        <button type="button" onClick={handleShare} className={outlineButton}>
          <Share2 size={17} aria-hidden="true" />
          {copied ? "Link copied" : "Share"}
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </p>

      {/* Owner */}
      <div className="mt-6 flex items-center gap-3 border-t border-black/10 pt-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B0B0B] text-sm font-bold text-[#D4AF37]">
          {property.owner.name
            .split(" ")
            .map((part) => part[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#0B0B0B]">{property.owner.name}</p>
          <p className="text-xs text-[#4A4A4A]">
            Owner · on KothaSathi since {property.owner.memberSince}
          </p>
        </div>
      </div>

      {showPhone ? (
        <a
          href={`tel:+977${property.owner.phone}`}
          className={`${primaryButton} mt-4 w-full`}
        >
          <Phone size={17} aria-hidden="true" />
          Call {property.owner.phone}
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setShowPhone(true)}
          className={`${primaryButton} mt-4 w-full`}
        >
          <Phone size={17} aria-hidden="true" />
          Show phone number
        </button>
      )}

      {/* Enquiry form */}
      <div className="mt-6 border-t border-black/10 pt-5">
        {status === "sent" ? (
          <div role="status" className="rounded-xl bg-[#F5F5F5] p-5 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0B0B0B] text-[#D4AF37]">
              <CheckCircle2 size={24} aria-hidden="true" />
            </span>
            <p className="mt-3 font-semibold text-[#0B0B0B]">Message sent</p>
            <p className="mt-1 text-sm leading-relaxed text-[#4A4A4A]">
              {property.owner.name} will get back to you on your mobile number.
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className={`mt-4 rounded-lg text-sm font-semibold text-[#0B0B0B] underline underline-offset-4 hover:text-[#8A6B14] ${interactive}`}
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <h2 className="text-base font-bold text-[#0B0B0B]">Message the owner</h2>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-700" aria-hidden="true" />
                <p>{formError}</p>
              </div>
            )}

            <div>
              <label htmlFor={nameId} className={fieldLabel}>
                Your name
              </label>
              <div className={`${fieldShell} ${errors.name ? fieldBad : fieldOk}`}>
                <input
                  id={nameId}
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={setField("name")}
                  disabled={sending}
                  placeholder="Full name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? `${nameId}-error` : undefined}
                  className={inputClass}
                />
              </div>
              <FieldError id={`${nameId}-error`}>{errors.name}</FieldError>
            </div>

            <div>
              <label htmlFor={phoneId} className={fieldLabel}>
                Mobile number
              </label>
              <div className={`${fieldShell} ${errors.phone ? fieldBad : fieldOk}`}>
                <input
                  id={phoneId}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={setField("phone")}
                  disabled={sending}
                  placeholder="98XXXXXXXX"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? `${phoneId}-error` : undefined}
                  className={inputClass}
                />
              </div>
              <FieldError id={`${phoneId}-error`}>{errors.phone}</FieldError>
            </div>

            <div>
              <label htmlFor={messageId} className={fieldLabel}>
                Message
              </label>
              <div className={`${fieldShell} ${errors.message ? fieldBad : fieldOk}`}>
                <textarea
                  id={messageId}
                  rows={4}
                  value={form.message}
                  onChange={setField("message")}
                  disabled={sending}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? `${messageId}-error` : undefined}
                  className={`${inputClass} resize-none`}
                />
              </div>
              <FieldError id={`${messageId}-error`}>{errors.message}</FieldError>
            </div>

            <button type="submit" disabled={sending} className={`${primaryButton} w-full`}>
              {sending ? (
                <>
                  <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <Send size={17} className="text-[#D4AF37]" aria-hidden="true" />
                  Send message
                </>
              )}
            </button>
          </form>
        )}
      </div>

      <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-[#4A4A4A]">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#8A6B14]" aria-hidden="true" />
        Visit the home and meet the owner before you book or pay any advance.
      </p>
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/*  BOOKING                                                                   */
/* -------------------------------------------------------------------------- */

function BookingPanel({
  property,
  user,
  booking,
  availableRooms,
  onRequireLogin,
}) {
  const { createBooking, roomOptionAvailable } = useData();
  const moveInId = useId();
  const agreeId = useId();
  const [open, setOpen] = useState(false);
  const [moveIn, setMoveIn] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [chargesAccepted, setChargesAccepted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [roomOptionId, setRoomOptionId] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const roomOptions = Array.isArray(property.roomOptions)
    ? property.roomOptions
    : [];
  const hasRoomOptions = roomOptions.length > 0;
  const selectedRoomOption = roomOptions.find((option) => option.id === roomOptionId);
  const selectedExtraCharges =
    selectedRoomOption?.extraCharges || property.extraCharges;

  const handleConfirm = (event) => {
    event.preventDefault();
    setFormError("");
    const next = {};
    if (!moveIn) next.moveIn = "Choose the date you plan to move in.";
    else if (moveIn < todayISO()) next.moveIn = "Choose today or a later date.";
    if (!agreed) next.agreed = "Tick the box to confirm you agree to the rules.";
    if (hasRoomOptions && !selectedRoomOption)
      next.roomOption = "Choose which room you want to rent.";
    if (selectedExtraCharges && !chargesAccepted)
      next.charges = "Accept the extra charges before booking.";
    setErrors(next);
    if (next.moveIn) return document.getElementById(moveInId)?.focus();
    if (next.roomOption)
      return document.getElementById(`${moveInId}-room-option`)?.focus();
    if (next.agreed) return document.getElementById(agreeId)?.focus();
    if (next.charges) return document.getElementById(`${agreeId}-charges`)?.focus();

    const result = createBooking({
      propertyId: property.id,
      bhadawalEmail: user.email,
      moveInDate: moveIn,
      quantity,
      chargesAccepted,
      roomOptionId: selectedRoomOption?.id || null,
    });
    if (!result.ok) return setFormError(result.error);
    window.location.hash = "#/bhadawal";
    return undefined;
  };

  let action;
  if (booking && booking.bhadawalEmail === user?.email) {
    action = (
      <>
        <Alert tone="success" title="You've booked this room">
          Pay your rent and see the owner's payment details in your panel.
        </Alert>
        <a href="#/bhadawal" className={`${primaryButton} mt-4 w-full`}>
          Go to my panel
          <ArrowRight size={17} className="text-[#D4AF37]" aria-hidden="true" />
        </a>
      </>
    );
  } else if (booking) {
    action = (
      <Alert tone="info" title="This room has been booked">
        Another bhadawal has already booked it. Browse other homes to find a
        similar place.
      </Alert>
    );
  } else if (!user) {
    action = (
      <button type="button" onClick={onRequireLogin} className={`${primaryButton} w-full`}>
        <Lock size={17} aria-hidden="true" />
        Log in to book this room
      </button>
    );
  } else if (user.role !== "bhadawal") {
    action = (
      <Alert tone="info">
        Only bhadawal accounts can book a room. You're logged in as{" "}
        {user.role === "owner" ? "a gharpeti" : "an admin"}.
      </Alert>
    );
  } else if (availableRooms < 1) {
    action = (
      <Alert tone="info" title="No rooms available">
        All rooms from this advertisement have been requested or booked.
      </Alert>
    );
  } else if (!open) {
    action = (
      <button type="button" onClick={() => setOpen(true)} className={`${primaryButton} w-full`}>
        <CalendarCheck size={17} className="text-[#D4AF37]" aria-hidden="true" />
        Book this room
      </button>
    );
  } else {
    action = (
      <form onSubmit={handleConfirm} noValidate className="space-y-4">
        <h2 className="text-base font-bold text-[#0B0B0B]">Confirm your booking</h2>

        {formError && <Alert tone="error">{formError}</Alert>}

        <div>
          <label htmlFor={moveInId} className={fieldLabel}>
            Move-in date
          </label>
          <div className={`${fieldShell} ${errors.moveIn ? fieldBad : fieldOk}`}>
            <input
              id={moveInId}
              type="date"
              min={todayISO()}
              value={moveIn}
              onChange={(e) => {
                setMoveIn(e.target.value);
                setErrors((previous) => ({ ...previous, moveIn: undefined }));
              }}
              aria-invalid={Boolean(errors.moveIn)}
              aria-describedby={errors.moveIn ? `${moveInId}-error` : undefined}
              className={inputClass}
            />
          </div>

          {hasRoomOptions && (
            <div>
              <label htmlFor={`${moveInId}-room-option`} className={fieldLabel}>
                Choose a room
              </label>
              <select
                id={`${moveInId}-room-option`}
                value={roomOptionId}
                onChange={(event) => {
                  setRoomOptionId(event.target.value);
                  setChargesAccepted(false);
                  setErrors((previous) => ({
                    ...previous,
                    roomOption: undefined,
                  }));
                }}
                aria-invalid={Boolean(errors.roomOption)}
                className={`${inputClass} rounded-xl border border-[#8A8A8A] px-3.5 py-3`}
              >
                <option value="">Select a room</option>
                {roomOptions.map((option) => {
                  const available = roomOptionAvailable(property, option.id);
                  return (
                    <option key={option.id} value={option.id} disabled={!available}>
                      {option.name} - NPR {formatPrice(option.price)}
                      {!available ? " (unavailable)" : ""}
                    </option>
                  );
                })}
              </select>
              {errors.roomOption && (
                <FieldError id={`${moveInId}-room-option-error`}>
                  {errors.roomOption}
                </FieldError>
              )}
            </div>
          )}

          {property.type === "Room" && !hasRoomOptions && (
            <div>
              <label htmlFor={`${moveInId}-quantity`} className={fieldLabel}>
                Number of rooms
              </label>
              <select
                id={`${moveInId}-quantity`}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                className={`${inputClass} rounded-xl border border-[#8A8A8A] px-3.5 py-3`}
              >
                {Array.from({ length: availableRooms }, (_, index) => index + 1).map(
                  (number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? "room" : "rooms"}
                    </option>
                  )
                )}
              </select>
            </div>
          )}

          {selectedRoomOption && (
            <div className="rounded-xl border border-black/10 bg-[#F5F5F5] p-4">
              <p className="font-semibold text-[#0B0B0B]">
                {selectedRoomOption.name} · NPR {formatPrice(selectedRoomOption.price)} / month
              </p>
              {selectedRoomOption.facilities?.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-[#2C2C2C]">
                  {selectedRoomOption.facilities.map((facility) => (
                    <li key={facility}>• {facility}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {selectedExtraCharges && (
            <div className="rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 p-4">
              <p className="font-semibold text-[#0B0B0B]">Extra charges</p>
              <ul className="mt-3 space-y-2 text-sm text-[#2C2C2C]">
                {selectedExtraCharges.electricityPerUnit > 0 && (
                  <li className="flex items-center gap-2">
                    <Zap size={16} aria-hidden="true" />
                    Electricity: NPR {formatPrice(selectedExtraCharges.electricityPerUnit)} per unit
                  </li>
                )}
                {selectedExtraCharges.waterMonthly > 0 && (
                  <li className="flex items-center gap-2">
                    <Droplets size={16} aria-hidden="true" />
                    Water: NPR {formatPrice(selectedExtraCharges.waterMonthly)} per month
                  </li>
                )}
                {selectedExtraCharges.wifiMonthly > 0 && (
                  <li className="flex items-center gap-2">
                    <Wifi size={16} aria-hidden="true" />
                    Wi-Fi: NPR {formatPrice(selectedExtraCharges.wifiMonthly)} per month
                  </li>
                )}
                {selectedExtraCharges.wastageMonthly > 0 && (
                  <li className="flex items-center gap-2">
                    <Trash2 size={16} aria-hidden="true" />
                    Wastage: NPR {formatPrice(selectedExtraCharges.wastageMonthly)} per month
                  </li>
                )}
              </ul>
              <label
                htmlFor={`${agreeId}-charges`}
                className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-[#2C2C2C]"
              >
                <input
                  id={`${agreeId}-charges`}
                  type="checkbox"
                  checked={chargesAccepted}
                  onChange={(event) => {
                    setChargesAccepted(event.target.checked);
                    setErrors((previous) => ({ ...previous, charges: undefined }));
                  }}
                  className="mt-0.5 h-4.5 w-4.5 shrink-0"
                />
                <span>I have reviewed and accept these extra charges.</span>
              </label>
              <FieldError id={`${agreeId}-charges-error`}>{errors.charges}</FieldError>
            </div>
          )}
          <FieldError id={`${moveInId}-error`}>{errors.moveIn}</FieldError>
        </div>

        <div>
          <label htmlFor={agreeId} className="flex cursor-pointer items-start gap-3 text-sm text-[#2C2C2C]">
            <input
              id={agreeId}
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                setErrors((previous) => ({ ...previous, agreed: undefined }));
              }}
              aria-invalid={Boolean(errors.agreed)}
              aria-describedby={errors.agreed ? `${agreeId}-error` : undefined}
              className="mt-0.5 h-4.5 w-4.5 shrink-0 rounded border-[#8A8A8A] accent-[#0B0B0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2"
            />
            <span className="leading-relaxed">
              I have read the rules and regulations on this page and agree to
              follow them
              {property.advance
                ? `, and I understand the owner collects ${property.advance.months} ${
                    property.advance.months === 1 ? "month's" : "months'"
                  } rent in advance.`
                : "."}
            </span>
          </label>
          <FieldError id={`${agreeId}-error`}>{errors.agreed}</FieldError>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setOpen(false)} className={outlineButton}>
            Cancel
          </button>
          <button type="submit" className={primaryButton}>
            Confirm booking
          </button>
        </div>
        <p className="text-xs leading-relaxed text-[#4A4A4A]">
          After you confirm, you'll go to your panel to pay and send the
          payment ticket. The room is occupied only after the owner verifies it.
        </p>
      </form>
    );
  }

  return (
    <section aria-label="Rent and booking" className="rounded-2xl border border-black/10 bg-white p-6 shadow-md">
      <p className="text-3xl font-bold tracking-tight text-[#0B0B0B]">
        {priceRangeLabel(property)}
        <span className="ml-1.5 text-sm font-medium text-[#4A4A4A]">per month</span>
      </p>
      {property.advance && (
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-[#D4AF37]/10 px-3 py-2 text-xs font-medium leading-relaxed text-[#0B0B0B]">
          <Wallet size={15} className="mt-0.5 shrink-0 text-[#8A6B14]" aria-hidden="true" />
          {property.advance.months} {property.advance.months === 1 ? "month" : "months"} advance
          rent required. See the advance rent notice below.
        </p>
      )}
      <div className="mt-5">{action}</div>
    </section>
  );
}

function RulesSection({ property }) {
  const rules = property.rules || [];
  return (
    <Section title="Rules and regulations">
      {rules.length > 0 ? (
        <>
          <ol className="space-y-3">
            {rules.map((rule, index) => (
              <li key={`${index}-${rule}`} className="flex items-start gap-3 text-sm text-[#2C2C2C]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B0B0B] text-xs font-bold text-[#D4AF37]">
                  {index + 1}
                </span>
                <span className="pt-0.5 leading-relaxed">{rule}</span>
              </li>
            ))}
          </ol>
          <Alert tone="notice" title="Please read before you book" className="mt-5">
            These rules are set by the owner. By booking this room you agree to
            follow every rule listed above.
          </Alert>
        </>
      ) : (
        <p className="text-sm text-[#4A4A4A]">
          The owner hasn't listed any rules for this home. Ask them before you
          book.
        </p>
      )}
    </Section>
  );
}

function AdvanceSection({ advance }) {
  if (!advance) return null;
  return (
    <Section title="Advance rent">
      <Alert tone="notice" title={`${advance.months} ${advance.months === 1 ? "month" : "months"} paid in advance`}>
        {advanceSummary(advance)}
      </Alert>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/*  SIMILAR HOMES                                                             */
/* -------------------------------------------------------------------------- */

function SimilarHomes({ current, homes }) {
  const similar = useMemo(
    () =>
      homes
        .filter((property) => property.id !== current.id)
        .sort((a, b) => Number(b.type === current.type) - Number(a.type === current.type))
        .slice(0, 3),
    [current, homes]
  );

  return (
    <section
      aria-labelledby="similar-heading"
      className="border-t border-black/10 bg-[#F5F5F5] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="similar-heading" className="text-2xl font-bold tracking-tight text-[#0B0B0B]">
          You might also like
        </h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {similar.map((property) => (
            <li key={property.id}>
              <a
                href={`#/property/${property.id}`}
                className={`group block overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm hover:shadow-lg ${interactive}`}
              >
                <div className="h-44 overflow-hidden bg-[#E5E5E5]">
                  <img
                    src={property.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold text-[#8A6B14]">{property.type}</p>
                  <h3 className="mt-1 text-base font-bold tracking-tight text-[#0B0B0B]">
                    {property.title}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#4A4A4A]">
                    <MapPin size={14} className="shrink-0" aria-hidden="true" />
                    {property.location}
                  </p>
                  <p className="mt-3 flex items-center justify-between text-base font-bold text-[#0B0B0B]">
                    <span>{priceRangeLabel(property)}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  NOT FOUND                                                                 */
/* -------------------------------------------------------------------------- */

function NotFound() {
  return (
    <main id="main-content" className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F5F5F5] text-[#4A4A4A]">
        <Home size={28} aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#0B0B0B]">
        We couldn't find that home
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#4A4A4A]">
        It may have been rented out or removed by the owner. Browse the latest
        rentals instead.
      </p>
      <a href="#/" className={`${primaryButton} mt-8`}>
        Browse rentals
        <ArrowRight size={17} className="text-[#D4AF37]" aria-hidden="true" />
      </a>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAGE                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Props:
 *  - propertyId: id from the URL (#/property/:id)
 *  - user: the logged-in person ({ email, role }) or null
 *  - favorites / onToggleFavorite: shared saved-homes state from App
 *  - onRequireLogin: called when a logged-out visitor tries to book
 */
export default function PropertyView({
  propertyId,
  user = null,
  favorites = [],
  onToggleFavorite = () => {},
  onRequireLogin = () => {},
}) {
  const {
    getProperty,
    bookingsForProperty,
    availableRoomCount,
    availableProperties,
  } = useData();
  const property = getProperty(propertyId);
  const propertyBookings = property ? bookingsForProperty(property.id) : [];
  const booking = propertyBookings.find(
    (item) => item.bhadawalEmail === user?.email
  );
  const availableRooms = property ? availableRoomCount(property) : 0;

  // Put the home's name in the browser tab.
  useEffect(() => {
    if (!property) return undefined;
    const previous = document.title;
    document.title = `${property.title} · KothaSathi`;
    return () => {
      document.title = previous;
    };
  }, [property]);

  return (
    <div className="min-h-screen bg-white text-[#0B0B0B] antialiased">
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#0B0B0B] shadow-md focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <PageHeader user={user} />

      {!property ? (
        <NotFound />
      ) : (
        <>
          <main id="main-content">
            <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
              {/* Breadcrumb */}
              <nav aria-label="Breadcrumb" className="mb-6">
                <a
                  href="#/"
                  className={`inline-flex items-center gap-1.5 rounded-lg py-1 text-sm font-semibold text-[#4A4A4A] hover:text-[#0B0B0B] ${interactive}`}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to all rentals
                </a>
              </nav>

              <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
                {/* Left column */}
                <div className="min-w-0 space-y-8">
                  <Gallery title={property.title} images={property.gallery} />

                  <header>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#F5F5F5] px-2.5 py-1 text-xs font-semibold text-[#8A6B14]">
                        {property.type}
                      </span>
                      {property.featured && (
                        <span className="rounded-md bg-[#0B0B0B] px-2.5 py-1 text-xs font-semibold text-[#D4AF37]">
                          Featured
                        </span>
                      )}
                    </div>
                    <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0B0B0B] sm:text-4xl">
                      {property.title}
                    </h1>
                    <p className="mt-2 flex items-center gap-1.5 text-base text-[#4A4A4A]">
                      <MapPin size={17} className="shrink-0" aria-hidden="true" />
                      {property.location}
                    </p>
                  </header>

                  <KeyFacts property={property} />

                  <Section title="About this home">
                    <p className="max-w-3xl text-base leading-relaxed text-[#2C2C2C]">
                      {property.description}
                    </p>
                  </Section>

                  <Section title="Facilities">
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {property.facilities.map((facility) => (
                        <li key={facility} className="flex items-start gap-3 text-sm text-[#2C2C2C]">
                          <CheckCircle2
                            size={19}
                            className="mt-0.5 shrink-0 text-[#8A6B14]"
                            aria-hidden="true"
                          />
                          {facility}
                        </li>
                      ))}
                    </ul>
                  </Section>

                  {Array.isArray(property.roomOptions) && property.roomOptions.length > 0 && (
                    <Section title="Available rooms">
                      <ul className="grid gap-4 sm:grid-cols-2">
                        {property.roomOptions.map((option) => (
                          <li
                            key={option.id}
                            className="rounded-2xl border border-black/10 bg-[#F5F5F5] p-5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="font-bold text-[#0B0B0B]">{option.name}</h3>
                              <p className="text-right text-sm font-bold text-[#8A6B14]">
                                NPR {formatPrice(option.price)} / month
                              </p>
                            </div>
                            {option.facilities?.length > 0 && (
                              <ul className="mt-3 space-y-2 text-sm text-[#2C2C2C]">
                                {option.facilities.map((facility) => (
                                  <li key={facility} className="flex items-start gap-2">
                                    <CheckCircle2
                                      size={16}
                                      className="mt-0.5 shrink-0 text-[#8A6B14]"
                                      aria-hidden="true"
                                    />
                                    {facility}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </Section>
                  )}

                  <AdvanceSection advance={property.advance} />

                  <RulesSection property={property} />

                  <Section title="Rent">
                    <dl className="grid max-w-md grid-cols-2 gap-y-3 text-sm">
                      <dt className="text-[#4A4A4A]">Monthly rent</dt>
                      <dd className="text-right font-semibold text-[#0B0B0B]">
                        {priceRangeLabel(property)}
                      </dd>
                      <dt className="text-[#4A4A4A]">Advance rent</dt>
                      <dd className="text-right font-semibold text-[#0B0B0B]">
                        {property.advance
                          ? `${property.advance.months} ${property.advance.months === 1 ? "month" : "months"}`
                          : "None"}
                      </dd>
                      <dt className="text-[#4A4A4A]">Available</dt>
                      <dd className="text-right font-semibold text-[#0B0B0B]">
                        {property.availableFrom}
                      </dd>
                      {property.type === "Room" && (
                        <>
                          <dt className="text-[#4A4A4A]">Rooms available</dt>
                          <dd className="text-right font-semibold text-[#0B0B0B]">
                            {availableRooms}
                          </dd>
                        </>
                      )}
                    </dl>
                  </Section>
                </div>

                {/* Right column */}
                <div className="space-y-6">
                  <BookingPanel
                    key={`${property.id}-${booking?.id || "free"}`}
                    property={property}
                    user={user}
                    booking={booking}
                    availableRooms={availableRooms}
                    onRequireLogin={onRequireLogin}
                  />
                  <ContactCard
                    key={property.id}
                    property={property}
                    isFavorite={favorites.includes(property.id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                </div>
              </div>
            </div>

            <SimilarHomes current={property} homes={availableProperties} />
          </main>
        </>
      )}

      <PageFooter />
    </div>
  );
}