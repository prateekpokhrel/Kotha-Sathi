import React, { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { DataProvider, useData } from "./data/store";
import { LanguageProvider } from "./data/i18n";
import { Logo, panelPath, roleLabel } from "./components/ui";

const Home = lazy(() => import("./pages/Home"));
const PropertyView = lazy(() => import("./pages/PropertyView"));
const BhadawalDashboard = lazy(() => import("./bhadawal/Dashboard"));
const GharpetiDashboard = lazy(() => import("./gharpeti/Dashboard"));
const ListProperty = lazy(() => import("./pages/ListProperty"));
const Login = lazy(() => import("./auth/Login"));
const Signup = lazy(() => import("./auth/Signup"));
const LegalPage = lazy(() => import("./pages/Legal"));

/*
 * Tiny hash router, so no extra dependency is needed yet.
 *   #/login            login page
 *   #/signup           signup page
 *   #/property/:id     property page (public)
 *   #/bhadawal         bhadawal panel (bhadawal only)
 *   #/gharpeti         gharpeti panel (gharpeti only)
 *   #/gharpeti/new     list a room (gharpeti only)
 *   anything else      home page (in-page anchors like "#properties" still work)
 */
const getRoute = () => {
  const hash = window.location.hash;
  if (hash === "#/login") return { view: "login" };
  if (hash === "#/signup") return { view: "signup" };
  if (hash === "#/privacy") return { view: "privacy" };
  if (hash === "#/terms") return { view: "terms" };
  if (hash === "#/bhadawal") return { view: "bhadawal" };
  if (hash === "#/gharpeti") return { view: "gharpeti" };
  if (hash === "#/gharpeti/new") return { view: "listProperty" };
  const editProperty = hash.match(/^#\/gharpeti\/edit\/(\d+)$/);
  if (editProperty)
    return { view: "listProperty", propertyId: Number(editProperty[1]) };
  const property = hash.match(/^#\/property\/(\d+)$/);
  if (property) return { view: "property", id: Number(property[1]) };
  return { view: "home" };
};

const USER_KEY = "kothasathi:user";
const loadUser = () => {
  try {
    return JSON.parse(window.localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
};

// Which role may open which page.
const REQUIRED_ROLE = {
  bhadawal: "bhadawal",
  gharpeti: "owner",
  listProperty: "owner",
};

function AccessDenied({ user, onLogout }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0B0B] px-4 text-center text-white">
      <Logo />
      <h1 className="mt-10 text-3xl font-bold tracking-tight">This page isn't for your account</h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-[#BDBDBD]">
        You're logged in as {roleLabel(user.role).toLowerCase()}. Switch to the
        right account to open this page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={panelPath(user.role)}
          className="inline-flex items-center rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#0B0B0B] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0B]"
        >
          Go to my panel
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0B]"
        >
          Log out
        </button>
      </div>
    </div>
  );
}

function RouteFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-screen bg-[#0B0B0B]"
    />
  );
}

function AppRoutes() {
  const { availableProperties } = useData();
  const [route, setRoute] = useState(getRoute);
  const [user, setUser] = useState(loadUser); // { email, role } after login
  const [favorites, setFavorites] = useState([]); // saved property ids
  const [returnTo, setReturnTo] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      const next = getRoute();
      setRoute(next);
      // Start every page except the home page at the top.
      if (next.view !== "home") window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const toggleFavorite = useCallback((id) => {
    setFavorites((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    );
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    try {
      window.localStorage.setItem(USER_KEY, JSON.stringify(loggedInUser));
    } catch {
      /* the session just won't survive a refresh */
    }

    // Send people back to where they were headed, when their role allows it.
    const target = returnTo ?? window.location.hash;
    let destination = panelPath(loggedInUser.role);
    if (/^#\/property\/\d+$/.test(target)) destination = target;
    else if (loggedInUser.role === "bhadawal" && target === "#/bhadawal") destination = target;
    else if (loggedInUser.role === "owner" && /^#\/gharpeti(\/new)?$/.test(target))
      destination = target;
    setReturnTo(null);
    window.location.hash = destination;
  };

  const handleLogout = () => {
    setUser(null);
    try {
      window.localStorage.removeItem(USER_KEY);
    } catch {
      /* nothing to clear */
    }
    window.location.hash = "#/";
  };

  const requireLogin = () => {
    setReturnTo(window.location.hash);
    window.location.hash = "#/login";
  };

  /* ---- public pages ---- */
  if (route.view === "login") return <Login onLogin={handleLogin} />;
  if (route.view === "signup") return <Signup />;
  if (route.view === "privacy")
    return <LegalPage type="privacy" />;
  if (route.view === "terms")
    return <LegalPage type="terms" />;

  if (route.view === "property") {
    return (
      <PropertyView
        key={route.id}
        propertyId={route.id}
        user={user}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onRequireLogin={requireLogin}
      />
    );
  }

  /* ---- role-protected panels ---- */
  const requiredRole = REQUIRED_ROLE[route.view];
  if (requiredRole) {
    if (!user) return <Login onLogin={handleLogin} />;
    if (user.role !== requiredRole) return <AccessDenied user={user} onLogout={handleLogout} />;

    if (route.view === "bhadawal") return <BhadawalDashboard user={user} onLogout={handleLogout} />;
    if (route.view === "gharpeti") return <GharpetiDashboard user={user} onLogout={handleLogout} />;
    return (
      <ListProperty
        user={user}
        onLogout={handleLogout}
        propertyId={route.propertyId}
      />
    );
  }

  return (
    <Home
      homes={availableProperties}
      user={user}
      onLogout={handleLogout}
      favorites={favorites}
      onToggleFavorite={toggleFavorite}
    />
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <DataProvider>
        <Suspense fallback={<RouteFallback />}>
          <AppRoutes />
        </Suspense>
      </DataProvider>
    </LanguageProvider>
  );
}