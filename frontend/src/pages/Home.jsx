import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  ChevronDown,
  Heart,
  Home,
  KeyRound,
  Menu,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { panelPath } from "../components/ui";
import { LanguageToggle } from "../data/i18n";
import { priceRangeForProperty, priceRangeLabel } from "../data/properties";

/* -------------------------------------------------------------------------- */
/*  PALETTE                                                                   */
/*  Jet black  #0B0B0B   Charcoal  #2C2C2C   Off-white #F5F5F5                */
/*  Gold       #D4AF37   Silver    #BDBDBD   Neutral gray #8A8A8A             */
/*  Deep gold  #8A6B14 (gold darkened for small text on light backgrounds)    */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*  DATA                                                                      */
/* -------------------------------------------------------------------------- */

const categories = [
  { name: "All properties", icon: Home },
  { name: "Rooms", icon: BedDouble },
  { name: "Flats", icon: Building2 },
  { name: "Apartments", icon: Building2 },
  { name: "Houses", icon: Home },
];

const budgetOptions = [
  { value: "100000", label: "Any budget" },
  { value: "10000", label: "Up to NPR 10,000" },
  { value: "20000", label: "Up to NPR 20,000" },
  { value: "30000", label: "Up to NPR 30,000" },
  { value: "50000", label: "Up to NPR 50,000" },
];

const DEFAULT_MAX_PRICE = "100000";
const DEFAULT_CATEGORY = "All properties";

/* -------------------------------------------------------------------------- */
/*  HELPERS                                                                   */
/* -------------------------------------------------------------------------- */

// Shared class strings keep focus + transition behaviour consistent.
// Light surfaces get a black ring; dark surfaces get a gold ring.
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2";
const focusRingDark =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0B]";
const interactive = `transition-all duration-200 ${focusRing}`;
const interactiveDark = `transition-all duration-200 ${focusRingDark}`;

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
// Black button for light surfaces.
const primaryButton = `${buttonBase} bg-[#0B0B0B] text-white hover:bg-[#2C2C2C] ${interactive}`;
// Gold button for dark surfaces.
const goldButton = `${buttonBase} bg-[#D4AF37] text-[#0B0B0B] hover:brightness-110 ${interactiveDark}`;

const fieldLabel = "mb-1.5 block text-xs font-semibold text-[#4A4A4A]";
const fieldShell =
  "flex items-center gap-3 rounded-xl border border-[#8A8A8A] bg-white px-3 py-2.5 transition-all duration-200 focus-within:border-[#0B0B0B] focus-within:ring-2 focus-within:ring-[#D4AF37]/50";

/**
 * Stand-in for a real API call. Replace the body with your fetch() and let
 * rejections bubble up – the page already renders loading and error states.
 */
const fetchProperties = (list) =>
  new Promise((resolve) => {
    window.setTimeout(() => resolve(list), 700);
  });

/* -------------------------------------------------------------------------- */
/*  SMALL SHARED PIECES                                                       */
/* -------------------------------------------------------------------------- */

// The logo sits on dark surfaces (header and footer).
function Logo({ className = "" }) {
  return (
    <a
      href="#top"
      aria-label="KothaSathi home"
      className={`inline-flex items-center gap-2.5 rounded-lg ${focusRingDark} ${className}`}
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

function SectionHeading({ id, title, description, align = "left", as: Tag = "h2" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <Tag id={id} className="text-2xl font-bold tracking-tight text-[#0B0B0B] sm:text-3xl">
        {title}
      </Tag>
      {description && (
        <p className="mt-3 text-base leading-relaxed text-[#4A4A4A]">
          {description}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  HEADER                                                                    */
/* -------------------------------------------------------------------------- */

const navLinks = [
  { href: "#properties", label: "Browse rentals" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#about", label: "Why KothaSathi" },
];

function Header({ mobileMenu, setMobileMenu, savedCount, user, onLogout }) {
  const toggleRef = useRef(null);
  const menuId = useId();

  // Close with Escape and hand focus back to the toggle button.
  useEffect(() => {
    if (!mobileMenu) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenu(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenu, setMobileMenu]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B0B0B]/95 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Logo />

        <ul className="hidden items-center gap-8 text-sm font-medium text-[#BDBDBD] md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={`rounded-md py-1 hover:text-[#D4AF37] ${interactiveDark}`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageToggle dark />
          {savedCount > 0 && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
              aria-label={`${savedCount} saved ${savedCount === 1 ? "home" : "homes"}`}
            >
              <Heart size={14} className="fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
              {savedCount} saved
            </span>
          )}
          {user ? (
            <>
              <a
                href={panelPath(user.role)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold text-white hover:text-[#D4AF37] ${interactiveDark}`}
              >
                My panel
              </a>
              <button
                type="button"
                onClick={onLogout}
                className={`rounded-lg px-3 py-2 text-sm font-semibold text-[#BDBDBD] hover:text-[#D4AF37] ${interactiveDark}`}
              >
                Log out
              </button>
            </>
          ) : (
            <a
              href="#/login"
              className={`rounded-lg px-3 py-2 text-sm font-semibold text-white hover:text-[#D4AF37] ${interactiveDark}`}
            >
              Log in
            </a>
          )}
          <a href="#/gharpeti/new" className={goldButton}>
            List your property
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageToggle dark />
          <button
            ref={toggleRef}
            type="button"
            className={`rounded-lg p-2.5 text-white hover:bg-white/10 ${interactiveDark}`}
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label={mobileMenu ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenu}
            aria-controls={menuId}
          >
            {mobileMenu ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {mobileMenu && (
        <div
          id={menuId}
          className="border-t border-white/10 bg-[#0B0B0B] px-4 py-5 shadow-lg md:hidden"
        >
          <ul className="flex flex-col gap-1 text-base font-medium text-white">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileMenu(false)}
                  className={`block rounded-lg px-3 py-3 hover:bg-white/5 hover:text-[#D4AF37] ${interactiveDark}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-3 border-t border-white/10 pt-4">
            {user ? (
              <>
                <a
                  href={panelPath(user.role)}
                  onClick={() => setMobileMenu(false)}
                  className={`rounded-xl border border-white/30 px-5 py-3 text-center text-sm font-semibold text-white hover:border-[#D4AF37] hover:text-[#D4AF37] ${interactiveDark}`}
                >
                  My panel
                </a>
                <button
                  type="button"
                  onClick={onLogout}
                  className={`rounded-xl px-5 py-3 text-center text-sm font-semibold text-[#BDBDBD] hover:text-[#D4AF37] ${interactiveDark}`}
                >
                  Log out
                </button>
              </>
            ) : (
              <a
                href="#/login"
                onClick={() => setMobileMenu(false)}
                className={`rounded-xl border border-white/30 px-5 py-3 text-center text-sm font-semibold text-white hover:border-[#D4AF37] hover:text-[#D4AF37] ${interactiveDark}`}
              >
                Log in
              </a>
            )}
            <a href="#/gharpeti/new" className={goldButton}>
              List your property
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/*  HERO                                                                      */
/* -------------------------------------------------------------------------- */

function Hero({ location, setLocation, category, setCategory, onSearch }) {
  const locationId = useId();
  const typeId = useId();

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[#0B0B0B] text-white"
    >
      {/* Soft gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(212,175,55,0.16),transparent_38%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20 lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-sm font-semibold text-[#D4AF37]">
            <MapPin size={15} aria-hidden="true" />
            Rentals across Nepal
          </p>

          <h1
            id="hero-heading"
            className="mt-5 max-w-xl text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]"
          >
            Find a rental you'll love coming home to.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#BDBDBD] sm:text-lg">
            Browse rooms, flats and houses that fit your budget, then contact
            the owner directly.
          </p>

          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Search rentals"
            className="mt-8 rounded-2xl border border-white/10 bg-white p-4 shadow-xl"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={locationId} className={fieldLabel}>
                  Where do you want to live?
                </label>
                <div className={fieldShell}>
                  <MapPin size={18} className="shrink-0 text-[#0B0B0B]" aria-hidden="true" />
                  <input
                    id={locationId}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City or neighbourhood"
                    autoComplete="off"
                    className="w-full min-w-0 bg-transparent text-sm text-[#0B0B0B] outline-none placeholder:text-[#6B6B6B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={typeId} className={fieldLabel}>
                  What type of place?
                </label>
                <div className={fieldShell}>
                  <Home size={18} className="shrink-0 text-[#0B0B0B]" aria-hidden="true" />
                  <select
                    id={typeId}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-transparent text-sm text-[#0B0B0B] outline-none"
                  >
                    {categories.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button type="submit" className={`${primaryButton} mt-4 w-full py-3.5`}>
              <Search size={18} aria-hidden="true" />
              Search rentals
            </button>
          </form>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#BDBDBD]">
            {["Search by area, rent and type", "Talk to owners directly"].map((text) => (
              <li key={text} className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#D4AF37]" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200"
            alt="Bright, comfortable living room in a modern rental home"
            className="h-[320px] w-full rounded-2xl border border-white/10 object-cover shadow-xl sm:h-[460px]"
          />
          <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-black/10 bg-white p-4 shadow-lg sm:bottom-6 sm:left-6 sm:right-auto sm:min-w-[270px]">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-[#0B0B0B] p-2.5 text-[#D4AF37]">
                <KeyRound size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-[#0B0B0B]">Your next home is waiting</p>
                <p className="mt-0.5 text-xs text-[#4A4A4A]">
                  New listings added by owners every week
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  CATEGORIES                                                                */
/* -------------------------------------------------------------------------- */

function CategoryNav({ category, onSelect }) {
  return (
    <section
      aria-labelledby="categories-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <SectionHeading
        id="categories-heading"
        title="What are you looking for?"
        description="Pick a property type to see matching homes."
      />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((item) => {
          const Icon = item.icon;
          const active = category === item.name;
          return (
            <button
              key={item.name}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(item.name)}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left ${interactive} ${
                active
                  ? "border-[#0B0B0B] bg-[#0B0B0B] shadow-md"
                  : "border-black/15 bg-white hover:border-[#0B0B0B] hover:shadow-sm"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  active ? "bg-white/10 text-[#D4AF37]" : "bg-[#F5F5F5] text-[#0B0B0B]"
                }`}
              >
                <Icon size={20} aria-hidden="true" />
              </span>
              <span
                className={`text-sm font-semibold ${
                  active ? "text-white" : "text-[#0B0B0B]"
                }`}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  LISTINGS                                                                  */
/* -------------------------------------------------------------------------- */

function PropertyCard({ property, isFavorite, onToggleFavorite }) {
  const [imageFailed, setImageFailed] = useState(!property.image);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-200 hover:shadow-lg motion-safe:hover:-translate-y-0.5">
      <div className="relative h-56 overflow-hidden bg-[#E5E5E5]">
        {imageFailed ? (
          <div className="flex h-full w-full items-center justify-center text-[#6B6B6B]">
            <Home size={40} aria-hidden="true" />
            <span className="sr-only">Photo unavailable</span>
          </div>
        ) : (
          <img
            src={property.image}
            alt={`${property.title} in ${property.location}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
        )}

        {property.featured && (
          <span className="absolute left-3 top-3 rounded-md bg-[#0B0B0B] px-2.5 py-1 text-xs font-semibold text-[#D4AF37] shadow-sm">
            Featured
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleFavorite(property.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${property.title} from saved homes` : `Save ${property.title}`}
          className={`absolute right-3 top-3 rounded-full bg-white p-2.5 shadow-sm hover:bg-[#F5F5F5] ${interactive}`}
        >
          <Heart
            size={18}
            aria-hidden="true"
            className={isFavorite ? "fill-[#0B0B0B] text-[#0B0B0B]" : "text-[#4A4A4A]"}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-[#8A6B14]">{property.type}</p>
        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[#0B0B0B]">
          <a
            href={`#/property/${property.id}`}
            className={`rounded-md hover:underline ${interactive}`}
          >
            {property.title}
          </a>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#4A4A4A]">
          <MapPin size={15} className="shrink-0" aria-hidden="true" />
          {property.location}
        </p>

        <ul className="mt-4 flex items-center gap-5 border-t border-black/10 pt-4 text-sm text-[#4A4A4A]">
          <li className="flex items-center gap-2">
            <BedDouble size={17} aria-hidden="true" />
            {property.beds} {property.beds === 1 ? "bedroom" : "bedrooms"}
          </li>
          <li className="flex items-center gap-2">
            <Bath size={17} aria-hidden="true" />
            {property.baths} {property.baths === 1 ? "bathroom" : "bathrooms"}
          </li>
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xl font-bold tracking-tight text-[#0B0B0B]">
              {priceRangeLabel(property)}
            </p>
            <p className="text-xs text-[#4A4A4A]">per month</p>
          </div>
          <a
            href={`#/property/${property.id}`}
            aria-label={`View details for ${property.title}`}
            className={primaryButton}
          >
            View details
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}

function PropertyCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm"
    >
      <div className="h-56 animate-pulse bg-[#E5E5E5]" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-16 animate-pulse rounded bg-[#E5E5E5]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#E5E5E5]" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-[#E5E5E5]" />
        <div className="h-px w-full bg-black/10" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 w-24 animate-pulse rounded bg-[#E5E5E5]" />
          <div className="h-10 w-32 animate-pulse rounded-xl bg-[#E5E5E5]" />
        </div>
      </div>
    </div>
  );
}

// Errors keep a restrained red so they stay unmistakable.
function ErrorAlert({ onRetry }) {
  return (
    <div
      role="alert"
      className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={22} className="mt-0.5 shrink-0 text-red-700" aria-hidden="true" />
        <div>
          <p className="font-semibold text-red-900">We couldn't load the listings</p>
          <p className="mt-1 text-sm text-red-800">
            Check your internet connection and try again.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className={`inline-flex items-center gap-2 rounded-xl bg-[#0B0B0B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2C2C2C] ${interactive}`}
      >
        <RefreshCw size={16} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-[#8A8A8A] bg-white px-6 py-16 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F5F5] text-[#4A4A4A]">
        <Search size={26} aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-lg font-bold text-[#0B0B0B]">No homes match your search</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#4A4A4A]">
        Try a different area, raise your maximum rent, or switch to another
        property type.
      </p>
      <button type="button" onClick={onReset} className={`${primaryButton} mt-6`}>
        Clear all filters
      </button>
    </div>
  );
}

function Listings({
  status,
  onRetry,
  filteredProperties,
  search,
  setSearch,
  maxPrice,
  setMaxPrice,
  showFilters,
  setShowFilters,
  favorites,
  toggleFavorite,
  resetFilters,
}) {
  const searchId = useId();
  const budgetId = useId();
  const panelId = useId();
  const count = filteredProperties.length;

  return (
    <section
      id="properties"
      aria-labelledby="listings-heading"
      className="scroll-mt-24 border-y border-black/10 bg-[#F5F5F5] py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2
              id="listings-heading"
              className="text-2xl font-bold tracking-tight text-[#0B0B0B] sm:text-3xl"
            >
              Homes available to rent
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A4A4A]">
              Compare rents, locations and facilities in one place.
            </p>
          </div>

          <p className="text-sm font-medium text-[#4A4A4A]" aria-live="polite">
            {status === "ready" && `${count} ${count === 1 ? "home" : "homes"} found`}
          </p>
        </div>

        {/* Filter bar */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#8A8A8A] bg-white px-4 py-3 shadow-sm transition-all duration-200 focus-within:border-[#0B0B0B] focus-within:ring-2 focus-within:ring-[#D4AF37]/50">
            <Search size={18} className="shrink-0 text-[#4A4A4A]" aria-hidden="true" />
            <label htmlFor={searchId} className="sr-only">
              Search by home name or location
            </label>
            <input
              id={searchId}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or location"
              className="w-full bg-transparent text-sm text-[#0B0B0B] outline-none placeholder:text-[#6B6B6B]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            aria-controls={panelId}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#8A8A8A] bg-white px-5 py-3 text-sm font-semibold text-[#0B0B0B] shadow-sm hover:border-[#0B0B0B] ${interactive}`}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Filters
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={resetFilters}
            className={`rounded-xl px-4 py-3 text-sm font-semibold text-[#0B0B0B] underline-offset-4 hover:bg-black/5 hover:underline ${interactive}`}
          >
            Clear filters
          </button>
        </div>

        <div id={panelId} hidden={!showFilters}>
          {showFilters && (
            <div className="mt-3 flex flex-wrap items-end gap-4 rounded-xl border border-black/10 bg-white p-5 shadow-sm">
              <div>
                <label htmlFor={budgetId} className={fieldLabel}>
                  Maximum monthly rent
                </label>
                <select
                  id={budgetId}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className={`min-w-[200px] rounded-lg border border-[#8A8A8A] bg-white px-4 py-2.5 text-sm text-[#0B0B0B] ${interactive}`}
                >
                  {budgetOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {status === "error" && <ErrorAlert onRetry={onRetry} />}

        {status === "loading" && (
          <div
            className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            role="status"
            aria-label="Loading listings"
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <PropertyCardSkeleton key={index} />
            ))}
          </div>
        )}

        {status === "ready" && count > 0 && (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavorite={favorites.includes(property.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}

        {status === "ready" && count === 0 && <EmptyState onReset={resetFilters} />}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  WHY / HOW IT WORKS / CTA                                                  */
/* -------------------------------------------------------------------------- */

const benefits = [
  {
    icon: Search,
    title: "Search the way you think",
    desc: "Narrow homes down by area, monthly rent and property type.",
  },
  {
    icon: ShieldCheck,
    title: "Know what you're getting",
    desc: "See photos, facilities and the full monthly rent before you visit.",
  },
  {
    icon: KeyRound,
    title: "Talk to the owner",
    desc: "Contact owners directly and arrange a visit on your schedule.",
  },
];

function Benefits() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl">
        <h2
          id="about-heading"
          className="text-2xl font-bold tracking-tight text-[#0B0B0B] sm:text-3xl"
        >
          Finding a home should be simple.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#4A4A4A]">
          KothaSathi connects property owners with people looking for a place to
          stay, without the middlemen.
        </p>
      </div>

      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {benefits.map(({ icon: Icon, title, desc }) => (
          <li
            key={title}
            className="rounded-2xl border border-black/10 bg-white p-7 shadow-sm transition-shadow duration-200 hover:shadow-md"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B0B0B] text-[#D4AF37]">
              <Icon size={24} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-bold tracking-tight text-[#0B0B0B]">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A4A4A]">{desc}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StepList({ steps, iconClass }) {
  return (
    <ol className="mt-6 space-y-4 text-sm">
      {steps.map((step) => (
        <li key={step} className="flex gap-3">
          <CheckCircle2 className={`mt-0.5 shrink-0 ${iconClass}`} size={19} aria-hidden="true" />
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

function HowItWorks({ onExplore }) {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="scroll-mt-24 border-y border-black/10 bg-[#F5F5F5] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="how-heading"
          align="center"
          title="Whether you rent or let, it takes three steps"
          description="Pick the side that fits you."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-black/10 bg-white p-8 shadow-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F5F5] text-[#0B0B0B]">
              <Search size={24} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-xl font-bold tracking-tight text-[#0B0B0B]">
              Looking for a place?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A4A4A]">
              Go from search to site visit in a few simple steps.
            </p>
            <div className="text-[#2C2C2C]">
              <StepList
                iconClass="text-[#8A6B14]"
                steps={[
                  "Search homes in the area you want.",
                  "Compare rents and facilities side by side.",
                  "Contact the owner to book a visit.",
                ]}
              />
            </div>
            <button
              type="button"
              onClick={onExplore}
              className={`mt-8 inline-flex items-center gap-2 rounded-lg py-1 text-sm font-semibold text-[#0B0B0B] underline-offset-4 hover:underline ${interactive}`}
            >
              Browse rentals
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </article>

          <article className="rounded-2xl bg-[#0B0B0B] p-8 text-white shadow-md">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#D4AF37]">
              <KeyRound size={24} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-xl font-bold tracking-tight">
              Have a property to rent out?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#BDBDBD]">
              Reach people who are actively searching for a home.
            </p>
            <div className="text-white/90">
              <StepList
                iconClass="text-[#D4AF37]"
                steps={[
                  "Create your listing in minutes.",
                  "Add photos, monthly rent and facilities.",
                  "Hear from interested tenants.",
                ]}
              />
            </div>
            <a href="#/gharpeti/new" className={`${goldButton} mt-8`}>
              List your property
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}

function OwnerCta() {
  return (
    <section
      aria-labelledby="owner-cta-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col items-start justify-between gap-7 rounded-2xl bg-[#2C2C2C] p-8 text-white shadow-md md:flex-row md:items-center md:p-12">
        <div className="max-w-xl">
          <h2
            id="owner-cta-heading"
            className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
          >
            Have an empty room or house?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#BDBDBD] sm:text-base">
            List it on KothaSathi and meet people who are searching for their
            next home.
          </p>
        </div>
        <a
          href="#/gharpeti/new"
          className={`${goldButton} shrink-0 px-6 py-3.5 focus-visible:ring-offset-[#2C2C2C]`}
        >
          Start listing
          <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  FOOTER                                                                    */
/* -------------------------------------------------------------------------- */

const footerColumns = [
  {
    title: "Explore",
    links: [
      { label: "Find rooms", href: "#properties" },
      { label: "Find flats", href: "#properties" },
      { label: "Find houses", href: "#properties" },
    ],
  },
  {
    title: "For owners",
    links: [
      { label: "List a property", href: "#" },
      { label: "Manage listings", href: "#" },
      { label: "Help centre", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "#about" },
      { label: "Contact us", href: "#" },
      { label: "Privacy policy", href: "#/privacy" },
      { label: "Terms & Conditions", href: "#/terms" },
    ],
  },
];

function Footer() {
  return (
    <footer className="bg-[#0B0B0B] text-[#BDBDBD]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Connecting people with places they can call home, and making
            renting easier across Nepal.
          </p>
        </div>

        {footerColumns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-bold text-white">{column.title}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className={`rounded-md hover:text-[#D4AF37] ${interactiveDark}`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10 px-4 py-6 text-center text-xs text-[#A3A3A3]">
        © {new Date().getFullYear()} KothaSathi. All rights reserved. Made in
        Nepal.
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAGE                                                                      */
/* -------------------------------------------------------------------------- */

export default function HomePage({
  homes = [],
  user = null,
  onLogout = () => {},
  favorites = [],
  onToggleFavorite = () => {},
}) {
  // --- State (saved homes now live in App so every page shares them) -------
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const [showFilters, setShowFilters] = useState(false);

  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"

  // --- Data loading ----------------------------------------------------------
  const loadProperties = useCallback(() => {
    let cancelled = false;
    setStatus("loading");
    fetchProperties(homes)
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [homes]);

  useEffect(() => loadProperties(), [loadProperties]);

  // --- Filtering (same logic as the original) --------------------------------
  const filteredProperties = useMemo(() => {
    return items.filter((property) => {
      const matchesLocation = property.location
        .toLowerCase()
        .includes(location.toLowerCase());

      const matchesSearch =
        property.title.toLowerCase().includes(search.toLowerCase()) ||
        property.location.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === DEFAULT_CATEGORY ||
        property.type === category.replace(/s$/, "");

      const matchesPrice =
        priceRangeForProperty(property).min <= Number(maxPrice);

      return matchesLocation && matchesSearch && matchesCategory && matchesPrice;
    });
  }, [items, location, search, category, maxPrice]);

  // --- Handlers --------------------------------------------------------------
  const scrollToProperties = () => {
    document.getElementById("properties")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  const resetFilters = () => {
    setLocation("");
    setSearch("");
    setCategory(DEFAULT_CATEGORY);
    setMaxPrice(DEFAULT_MAX_PRICE);
  };

  const selectCategory = (name) => {
    setCategory(name);
    scrollToProperties();
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-white text-[#0B0B0B] antialiased"
    >
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#0B0B0B] shadow-md focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <Header
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
        savedCount={favorites.length}
        user={user}
        onLogout={onLogout}
      />

      <main id="main-content">
        <Hero
          location={location}
          setLocation={setLocation}
          category={category}
          setCategory={setCategory}
          onSearch={scrollToProperties}
        />
        <CategoryNav category={category} onSelect={selectCategory} />
        <Listings
          status={status}
          onRetry={loadProperties}
          filteredProperties={filteredProperties}
          search={search}
          setSearch={setSearch}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          showFilters={showFilters}
          setShowFilters={setShowFilters}
          favorites={favorites}
          toggleFavorite={onToggleFavorite}
          resetFilters={resetFilters}
        />
        <Benefits />
        <HowItWorks onExplore={scrollToProperties} />
        <OwnerCta />
      </main>

      <Footer />
    </div>
  );
}