import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import {
  properties as seedProperties,
  SAMPLE_PAYOUTS,
} from "./properties";

/**
 * Front-end data store.
 *
 * Everything lives in this browser's localStorage so the whole flow
 * (list a room -> book it -> pay rent -> owner confirms) works without a
 * backend. When you add a real API, replace the functions in `actions`
 * with fetch() calls and keep the rest of the app as it is.
 *
 * IMPORTANT: in production, the server (not this file) must decide who may
 * see an owner's payment details: only a bhadawal with an active booking.
 */

const STORAGE_KEY = "kothasathi:data:v1";
const EMPTY = { listings: [], bookings: [], payments: [], payouts: {} };

const load = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
};

const uid = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function reducer(state, action) {
  switch (action.type) {
    case "ADD_LISTING":
      return { ...state, listings: [...state.listings, action.listing] };
    case "UPDATE_LISTING":
      return {
        ...state,
        listings: state.listings.map((listing) =>
          listing.id === action.listing.id ? action.listing : listing
        ),
      };
    case "SAVE_PAYOUT":
      return { ...state, payouts: { ...state.payouts, [action.email]: action.payout } };
    case "CREATE_BOOKING":
      return { ...state, bookings: [...state.bookings, action.booking] };
    case "END_BOOKING":
      return {
        ...state,
        bookings: state.bookings.map((booking) =>
          booking.id === action.id
            ? { ...booking, status: "ended", endedAt: new Date().toISOString() }
            : booking
        ),
      };
    case "ADD_PAYMENT":
      return { ...state, payments: [...state.payments, action.payment] };
    case "REVIEW_PAYMENT":
      {
        const payment = state.payments.find((item) => item.id === action.id);
        const payments = state.payments.map((payment) =>
          payment.id === action.id
            ? {
                ...payment,
                status: action.status,
                reason: action.reason || "",
                reviewedAt: new Date().toISOString(),
              }
            : payment
        );
        const bookings =
          action.status === "confirmed" && payment
            ? state.bookings.map((booking) =>
                booking.id === payment.bookingId && booking.status === "pending"
                  ? { ...booking, status: "active", confirmedAt: new Date().toISOString() }
                  : booking
              )
            : state.bookings;
        return { ...state, payments, bookings };
      }
    default:
      return state;
  }
}

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const write = () => {
      if (cancelled) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        setStorageError(false);
      } catch {
        // Usually "quota exceeded" because of large photos.
        setStorageError(true);
      }
    };
    const timeout = window.setTimeout(write, 180);
    const flush = () => {
      window.clearTimeout(timeout);
      write();
    };
    window.addEventListener("pagehide", flush);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      window.removeEventListener("pagehide", flush);
    };
  }, [state]);

  const allProperties = useMemo(
    () => [...seedProperties, ...state.listings],
    [state.listings]
  );

  const activeBooking = useCallback(
    (propertyId) =>
      state.bookings.find(
        (booking) =>
          booking.propertyId === Number(propertyId) &&
          (booking.status === "active" || booking.status === "pending")
      ),
    [state.bookings]
  );

  const bookingsForProperty = useCallback(
    (propertyId) =>
      state.bookings.filter(
        (booking) =>
          booking.propertyId === Number(propertyId) &&
          (booking.status === "active" || booking.status === "pending")
      ),
    [state.bookings]
  );

  const availableRoomCount = useCallback(
    (propertyOrId) => {
      const property =
        typeof propertyOrId === "object"
          ? propertyOrId
          : allProperties.find((item) => item.id === Number(propertyOrId));
      if (!property) return 0;
      const total = property.type === "Room" ? Number(property.roomCount) || 1 : 1;
      const reserved = bookingsForProperty(property.id).reduce(
        (sum, booking) => sum + (Number(booking.quantity) || 1),
        0
      );

      return Math.max(0, total - reserved);
    },
    [allProperties, bookingsForProperty]
  );

  const roomOptionAvailable = useCallback(
    (propertyOrId, roomOptionId) => {
      const property =
        typeof propertyOrId === "object"
          ? propertyOrId
          : allProperties.find((item) => item.id === Number(propertyOrId));
      if (!property || !roomOptionId) return false;
      return !state.bookings.some(
        (booking) =>
          booking.propertyId === property.id &&
          booking.roomOptionId === roomOptionId &&
          (booking.status === "active" || booking.status === "pending")
      );
    },
    [allProperties, state.bookings]
  );

  const availableProperties = useMemo(
    () => allProperties.filter((property) => availableRoomCount(property) > 0),
    [allProperties, availableRoomCount]
  );

  const getProperty = useCallback(
    (id) => allProperties.find((property) => property.id === Number(id)),
    [allProperties]
  );

  const payoutFor = useCallback(
    (email) => state.payouts[email] || SAMPLE_PAYOUTS[email] || null,
    [state.payouts]
  );

  const value = useMemo(
    () => ({
      storageError,
      allProperties,
      availableProperties,
      getProperty,
      payoutFor,
      bookingForProperty: activeBooking,
      bookingsForProperty,
      availableRoomCount,
      roomOptionAvailable,

      listingsForOwner: (email) =>
        allProperties.filter((property) => property.ownerEmail === email),

      bookingsForBhadawal: (email) =>
        state.bookings.filter((booking) => booking.bhadawalEmail === email),

      bookingsForOwner: (email) =>
        state.bookings.filter(
          (booking) => getProperty(booking.propertyId)?.ownerEmail === email
        ),

      paymentsForBooking: (bookingId) =>
        state.payments
          .filter((payment) => payment.bookingId === bookingId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

      paymentsForOwner: (email) =>
        state.payments
          .filter((payment) => {
            const booking = state.bookings.find((item) => item.id === payment.bookingId);
            return booking && getProperty(booking.propertyId)?.ownerEmail === email;
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

      // ---- actions -----------------------------------------------------------
      savePayout: (email, payout) => dispatch({ type: "SAVE_PAYOUT", email, payout }),

      addListing: (data, ownerEmail) => {
        const nextId = Math.max(0, ...allProperties.map((property) => property.id)) + 1;
        const payout = payoutFor(ownerEmail);
        const listing = {
          ...data,
          id: nextId,
          ownerEmail,
          featured: false,
          image: data.gallery[0] || "",
          owner: {
            name: payout?.name || "Owner",
            phone: payout?.phone || "",
            memberSince: String(new Date().getFullYear()),
          },
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: "ADD_LISTING", listing });
        return listing;
      },

      updateListing: (propertyId, data, ownerEmail) => {
        const property = state.listings.find(
          (listing) => listing.id === Number(propertyId)
        );
        if (!property) return { ok: false, error: "That listing no longer exists." };
        if (property.ownerEmail !== ownerEmail)
          return { ok: false, error: "You can only edit your own listings." };
        const hasActiveBooking = state.bookings.some(
          (booking) =>
            booking.propertyId === Number(propertyId) &&
            (booking.status === "active" || booking.status === "pending")
        );
        if (hasActiveBooking)
          return {
            ok: false,
            error: "This listing cannot be edited while a room is booked or on rent.",
          };
        const listing = {
          ...property,
          ...data,
          id: property.id,
          ownerEmail: property.ownerEmail,
          image: data.gallery[0] || "",
          updatedAt: new Date().toISOString(),
        };
        dispatch({ type: "UPDATE_LISTING", listing });
        return { ok: true, listing };
      },

      createBooking: ({
        propertyId,
        bhadawalEmail,
        moveInDate,
        quantity = 1,
        chargesAccepted = false,
        roomOptionId = null,
      }) => {
        if (!getProperty(propertyId)) return { ok: false, error: "That home no longer exists." };
        const property = getProperty(propertyId);
        const hasRoomOptions =
          property.type === "Room" &&
          Array.isArray(property.roomOptions) &&
          property.roomOptions.length > 0;
        const roomOption = hasRoomOptions
          ? property.roomOptions.find((option) => option.id === roomOptionId)
          : null;
        if (hasRoomOptions && !roomOption)
          return { ok: false, error: "Choose a room before booking." };
        if (hasRoomOptions && !roomOptionAvailable(property, roomOptionId))
          return { ok: false, error: "That room has already been requested." };

        const requested = hasRoomOptions ? 1 : property.type === "Room" ? Number(quantity) || 1 : 1;
        const available = availableRoomCount(property);
        if (requested < 1 || requested > available)
          return {
            ok: false,
            error: `Only ${available} ${available === 1 ? "room" : "rooms"} are available.`,
          };
        const selectedExtraCharges = roomOption?.extraCharges || property.extraCharges;
        if (selectedExtraCharges && !chargesAccepted)
          return { ok: false, error: "Accept the extra charges before booking." };
        const booking = {
          id: uid("bk"),
          propertyId: Number(propertyId),
          bhadawalEmail,
          moveInDate,
          quantity: requested,
          roomOptionId: roomOption?.id || null,
          roomName: roomOption?.name || "",
          price: roomOption?.price || property.price,
          facilities: roomOption?.facilities || [],
          extraCharges: selectedExtraCharges || null,
          chargesAccepted,
          secretMessage: property.secretMessage || "",
          status: "pending",
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: "CREATE_BOOKING", booking });
        return { ok: true, booking };
      },

      endBooking: (id) => dispatch({ type: "END_BOOKING", id }),

      addPayment: (payment) =>
        dispatch({
          type: "ADD_PAYMENT",
          payment: {
            ...payment,
            id: uid("pay"),
            status: "pending",
            reference: payment.reference || "",
            slip: payment.slip || "",
            createdAt: new Date().toISOString(),
          },
        }),

      reviewPayment: (id, status, reason) =>
        dispatch({ type: "REVIEW_PAYMENT", id, status, reason }),
    }),
    [
      state,
      storageError,
      allProperties,
      availableProperties,
      getProperty,
      payoutFor,
      activeBooking,
      bookingsForProperty,
      availableRoomCount,
      roomOptionAvailable,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside <DataProvider>");
  return context;
}