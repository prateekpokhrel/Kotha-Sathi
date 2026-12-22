import React, { useId, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Home,
  Landmark,
  MapPin,
  Plus,
  QrCode,
  Save,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { formatPrice, priceRangeLabel } from "../data/properties";
import { useData } from "../data/store";
import {
  Alert,
  FieldError,
  FilePicker,
  PanelLayout,
  StatCard,
  StatusBadge,
  TextField,
  card,
  dangerButton,
  formatDate,
  imageToDataUrl,
  interactive,
  monthKey,
  monthLabel,
  outlineButton,
  primaryButton,
  smallButton,
} from "../components/ui";

// Nepali mobile numbers: 10 digits starting 97 or 98 (optional +977 prefix).
const PHONE_PATTERN = /^9[78]\d{8}$/;
const normalisePhone = (value) => value.replace(/[\s-]/g, "").replace(/^\+977/, "");

const methodLabel = { qr: "QR code", bank: "Bank transfer", wallet: "Mobile wallet" };

/* -------------------------------------------------------------------------- */
/*  TAB: MY ROOMS                                                             */
/* -------------------------------------------------------------------------- */

function RoomCard({ property, bookings }) {
  const { endBooking, paymentsForBooking } = useData();
  const [confirming, setConfirming] = useState(false);
  const activeBookings = bookings.filter((booking) => booking.status === "active");
  const pendingBookings = bookings.filter((booking) => booking.status === "pending");
  const occupiedCount = activeBookings.reduce(
    (sum, booking) => sum + (Number(booking.quantity) || 1),
    0
  );
  const pendingCount = pendingBookings.reduce(
    (sum, booking) => sum + (Number(booking.quantity) || 1),
    0
  );
  const roomCount = property.type === "Room" ? Number(property.roomCount) || 1 : 1;
  const availableCount = Math.max(0, roomCount - occupiedCount - pendingCount);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      <div className="flex h-40 items-center justify-center overflow-hidden bg-[#E5E5E5] text-[#6B6B6B]">
        {property.image ? (
          <img src={property.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <Home size={36} aria-hidden="true" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold tracking-tight text-[#0B0B0B]">{property.title}</h3>
          <StatusBadge status={availableCount > 0 ? "available" : "booked"} />
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#4A4A4A]">
          <MapPin size={15} className="shrink-0" aria-hidden="true" />
          {property.location}
        </p>
        <p className="mt-3 text-lg font-bold text-[#0B0B0B]">
          {priceRangeLabel(property)}
          <span className="ml-1 text-sm font-medium text-[#4A4A4A]">/ month</span>
        </p>

        <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <li className="rounded-md bg-[#F5F5F5] px-2.5 py-1 text-[#2C2C2C]">
            {(property.rules || []).length} {(property.rules || []).length === 1 ? "rule" : "rules"}
          </li>
          {property.advance && (
            <li className="rounded-md bg-[#D4AF37]/15 px-2.5 py-1 text-[#6B520E]">
              {property.advance.months}-month advance
            </li>
          )}
        </ul>

        {property.type === "Room" && (
          <p className="mt-3 text-sm text-[#4A4A4A]">
            {availableCount} of {roomCount} rooms available
            {pendingCount > 0 && ` · ${pendingCount} awaiting payment verification`}
          </p>
        )}

        {bookings.map((booking) => {
          const advancePayment = paymentsForBooking(booking.id).find(
            (payment) => payment.type === "advance" && payment.status === "confirmed"
          );
          return (
            <div key={booking.id} className="mt-3 rounded-lg bg-[#F5F5F5] px-3 py-3 text-sm text-[#2C2C2C]">
              <div className="flex items-center justify-between gap-3">
                <span>
                  <span className="font-semibold">{booking.bhadawalEmail}</span>
                  {" · "}{booking.quantity || 1} {booking.quantity === 1 ? "room" : "rooms"}
                </span>
                <StatusBadge status={booking.status} />
              </div>
              <p className="mt-1 text-xs text-[#4A4A4A]">
                Move-in {formatDate(booking.moveInDate)}
              </p>
              {booking.status === "active" && (
                <button
                  type="button"
                  onClick={() => setConfirming(booking.id)}
                  className={`${dangerButton} mt-3`}
                >
                  End tenancy
                </button>
              )}
              {confirming === booking.id && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                  <p>
                    End this tenancy? The room becomes available again.
                    {advancePayment &&
                      ` The advance of NPR ${formatPrice(advancePayment.amount)} is the last month's rent.`}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => endBooking(booking.id)} className={`${smallButton} bg-red-700 text-white`}>
                      Yes, end
                    </button>
                    <button type="button" onClick={() => setConfirming(false)} className={`${smallButton} border border-[#8A8A8A] bg-white`}>
                      Keep
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <div className="mt-auto flex flex-wrap gap-3 pt-5">
          <a href={`#/property/${property.id}`} className={outlineButton}>
            View page
          </a>
          {bookings.length === 0 ? (
            <a
              href={`#/gharpeti/edit/${property.id}`}
              className={outlineButton}
            >
              Edit details
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="Editing is unavailable while a room is booked or on rent."
              className={`${outlineButton} cursor-not-allowed opacity-60`}
            >
              Edit unavailable
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function RoomsTab({ listings }) {
  const { bookingsForProperty } = useData();

  if (listings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#8A8A8A] bg-white px-6 py-16 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F5F5] text-[#4A4A4A]">
          <Building2 size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-lg font-bold text-[#0B0B0B]">You haven't listed a room yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4A4A4A]">
          Add your first room with photos, rent, house rules and an optional
          advance-rent note. Bhadawal can book it straight away.
        </p>
        <a href="#/gharpeti/new" className={`${primaryButton} mt-6`}>
          <Plus size={17} className="text-[#D4AF37]" aria-hidden="true" />
          Add a room
        </a>
      </div>
    );
  }

  return (
    <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {listings.map((property) => (
        <li key={property.id}>
          <RoomCard property={property} bookings={bookingsForProperty(property.id)} />
        </li>
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/*  TAB: PAYMENTS                                                             */
/* -------------------------------------------------------------------------- */

function PaymentsTab({ payments }) {
  const { reviewPayment, bookingsForOwner, getProperty } = useData();
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState("");
  const reasonId = useId();

  if (payments.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#8A8A8A] bg-white px-6 py-16 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F5F5] text-[#4A4A4A]">
          <Banknote size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-lg font-bold text-[#0B0B0B]">No payments yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4A4A4A]">
          When a bhadawal pays you and submits the receipt reference, it shows up
          here for you to confirm.
        </p>
      </div>
    );
  }

  const bookings = bookingsForOwner;
  const describe = (payment) => {
    const booking = bookings(payment.ownerEmail).find((item) => item.id === payment.bookingId);
    return booking ? { booking, property: getProperty(booking.propertyId) } : {};
  };

  return (
    <div className={`${card} overflow-x-auto p-0`}>
      <table className="w-full min-w-[760px] text-left text-sm">
        <caption className="sr-only">Payments from your bhadawal</caption>
        <thead>
          <tr className="border-b border-black/10 bg-[#F5F5F5] text-xs text-[#4A4A4A]">
            {["Bhadawal", "Room", "For", "Amount", "Paid via", "Reference", "Status", "Action"].map(
              (heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                  {heading}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => {
            const { booking, property } = describe(payment);
            return (
              <tr key={payment.id} className="border-b border-black/5 align-top">
                <td className="px-4 py-3 font-medium text-[#0B0B0B]">{booking?.bhadawalEmail}</td>
                <td className="px-4 py-3">{property?.title}</td>
                <td className="px-4 py-3">
                  {payment.type === "advance" ? "Advance rent" : monthLabel(payment.month)}
                </td>
                <td className="px-4 py-3 font-semibold">NPR {formatPrice(payment.amount)}</td>
                <td className="px-4 py-3">{methodLabel[payment.method]}</td>
                <td className="px-4 py-3">
                  <span className="font-mono text-xs">{payment.reference}</span>
                  {payment.slip && (
                    <a
                      href={payment.slip}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 block"
                    >
                      <img
                        src={payment.slip}
                        alt="Payment slip"
                        className="h-20 w-20 rounded-lg border border-black/10 object-cover"
                      />
                      <span className="mt-1 block text-xs font-semibold text-[#8A6B14] underline">
                        View payment slip
                      </span>
                    </a>
                  )}
                  {payment.note && (
                    <p className="mt-1 max-w-[180px] text-xs text-[#4A4A4A]">“{payment.note}”</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={payment.status} />
                </td>
                <td className="px-4 py-3">
                  {payment.status === "pending" &&
                    (rejectingId === payment.id ? (
                      <div className="w-52 space-y-2">
                        <label htmlFor={reasonId} className="sr-only">
                          Reason for rejecting this payment
                        </label>
                        <input
                          id={reasonId}
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder="Reason (optional)"
                          maxLength={120}
                          className="w-full rounded-lg border border-[#8A8A8A] px-3 py-2 text-xs outline-none focus:border-[#0B0B0B] focus:ring-2 focus:ring-[#D4AF37]/50"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              reviewPayment(payment.id, "rejected", reason.trim());
                              setRejectingId(null);
                              setReason("");
                            }}
                            className={`${smallButton} bg-red-700 text-white hover:bg-red-800 ${interactive}`}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingId(null)}
                            className={`${smallButton} border border-[#8A8A8A] bg-white ${interactive}`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => reviewPayment(payment.id, "confirmed")}
                          className={`${smallButton} bg-[#0B0B0B] text-white hover:bg-[#2C2C2C] ${interactive}`}
                        >
                          <CheckCircle2 size={14} className="text-[#D4AF37]" aria-hidden="true" />
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingId(payment.id);
                            setReason("");
                          }}
                          className={`${smallButton} border border-[#8A8A8A] bg-white ${interactive}`}
                        >
                          <X size={14} aria-hidden="true" />
                          Reject
                        </button>
                      </div>
                    ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  TAB: PAYMENT DETAILS                                                      */
/* -------------------------------------------------------------------------- */

function PayoutTab({ user }) {
  const { payoutFor, savePayout } = useData();
  const existing = payoutFor(user.email);
  const qrId = useId();
  const baseId = useId();

  const [form, setForm] = useState({
    name: existing?.name || "",
    phone: existing?.phone || "",
    wallet: existing?.wallet || "",
    bankName: existing?.bank?.bankName || "",
    accountName: existing?.bank?.accountName || "",
    accountNumber: existing?.bank?.accountNumber || "",
    branch: existing?.bank?.branch || "",
  });
  const [qr, setQr] = useState(existing?.qr || "");
  const [errors, setErrors] = useState({});
  const [qrError, setQrError] = useState("");
  const [saved, setSaved] = useState(false);

  const setField = (name) => (event) => {
    setForm((previous) => ({ ...previous, [name]: event.target.value }));
    setErrors((previous) => ({ ...previous, [name]: undefined, methods: undefined }));
    setSaved(false);
  };

  const handleQr = async ([file]) => {
    if (!file) return;
    setQrError("");
    try {
      setQr(await imageToDataUrl(file, { maxSize: 900, quality: 0.92 }));
      setErrors((previous) => ({ ...previous, methods: undefined }));
      setSaved(false);
    } catch (error) {
      setQrError(error.message);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};
    const phone = normalisePhone(form.phone);
    if (!form.name.trim()) next.name = "Enter your name as bhadawal should see it.";
    if (!phone) next.phone = "Enter your mobile number.";
    else if (!PHONE_PATTERN.test(phone)) next.phone = "Enter a 10-digit mobile number, like 98XXXXXXXX.";

    const bankStarted = form.bankName || form.accountName || form.accountNumber || form.branch;
    if (bankStarted) {
      if (!form.bankName.trim()) next.bankName = "Enter the bank name.";
      if (!form.accountName.trim()) next.accountName = "Enter the account holder's name.";
      if (!form.accountNumber.trim()) next.accountNumber = "Enter the account number.";
    }
    const hasMethod = qr || form.accountNumber.trim() || form.wallet.trim();
    if (!hasMethod)
      next.methods = "Add at least one way to get paid: a QR code, bank account or wallet ID.";

    setErrors(next);
    if (Object.keys(next).length > 0) {
      const firstField = ["name", "phone", "bankName", "accountName", "accountNumber"].find(
        (key) => next[key]
      );
      if (firstField) document.getElementById(`${baseId}-${firstField}`)?.focus();
      return;
    }

    savePayout(user.email, {
      name: form.name.trim(),
      phone,
      wallet: form.wallet.trim(),
      qr,
      bank: {
        bankName: form.bankName.trim(),
        accountName: form.accountName.trim(),
        accountNumber: form.accountNumber.trim(),
        branch: form.branch.trim(),
      },
    });
    setSaved(true);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="space-y-8">
        <Alert tone="notice" title="Who can see these details?">
          Only bhadawal who have booked one of your rooms see this QR code and
          bank information, inside their panel. Use the account where you want
          to receive rent.
        </Alert>

        {saved && (
          <Alert tone="success" title="Payment details saved">
            Your bhadawal will pay rent to these details from now on.
          </Alert>
        )}
        {errors.methods && <Alert tone="error">{errors.methods}</Alert>}

        <section className={card} aria-labelledby={`${baseId}-about`}>
          <h2 id={`${baseId}-about`} className="text-lg font-bold text-[#0B0B0B]">
            About you
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField id={`${baseId}-name`} label="Your name" value={form.name} onChange={setField("name")} error={errors.name} autoComplete="name" />
            <TextField id={`${baseId}-phone`} label="Mobile number" type="tel" inputMode="tel" value={form.phone} onChange={setField("phone")} error={errors.phone} placeholder="98XXXXXXXX" autoComplete="tel" />
          </div>
        </section>

        <section className={card} aria-labelledby={`${baseId}-bank`}>
          <h2 id={`${baseId}-bank`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
            <Landmark size={20} aria-hidden="true" />
            Bank account
          </h2>
          <p className="mt-1 text-sm text-[#4A4A4A]">Optional if you add a QR code or wallet instead.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField id={`${baseId}-bankName`} label="Bank name" value={form.bankName} onChange={setField("bankName")} error={errors.bankName} placeholder="e.g. Nabil Bank" />
            <TextField id={`${baseId}-accountName`} label="Account holder name" value={form.accountName} onChange={setField("accountName")} error={errors.accountName} />
            <TextField id={`${baseId}-accountNumber`} label="Account number" inputMode="numeric" value={form.accountNumber} onChange={setField("accountNumber")} error={errors.accountNumber} />
            <TextField id={`${baseId}-branch`} label="Branch" optional value={form.branch} onChange={setField("branch")} />
          </div>
        </section>

        <section className={card} aria-labelledby={`${baseId}-wallet`}>
          <h2 id={`${baseId}-wallet`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
            <Smartphone size={20} aria-hidden="true" />
            Mobile wallet
          </h2>
          <div className="mt-4">
            <TextField
              id={`${baseId}-wallet-input`}
              label="Wallet ID"
              optional
              value={form.wallet}
              onChange={setField("wallet")}
              placeholder="e.g. 98XXXXXXXX (eSewa)"
              hint="Include the wallet name so bhadawal know where to send it."
            />
          </div>
        </section>

        <button type="submit" className={primaryButton}>
          <Save size={17} className="text-[#D4AF37]" aria-hidden="true" />
          Save payment details
        </button>
      </div>

      {/* QR code */}
      <section className={card} aria-labelledby={`${baseId}-qr`}>
        <h2 id={`${baseId}-qr`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
          <QrCode size={20} aria-hidden="true" />
          Payment QR code
        </h2>
        <p className="mt-1 text-sm text-[#4A4A4A]">
          Upload the QR from your banking or wallet app. Optional.
        </p>

        <div className="mt-4 flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#8A8A8A] bg-[#F5F5F5]">
          {qr ? (
            <img src={qr} alt="Your payment QR code" className="h-full w-full object-contain" />
          ) : (
            <p className="px-6 text-center text-sm text-[#4A4A4A]">No QR code uploaded</p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <FilePicker id={qrId} label={qr ? "Replace QR code" : "Upload QR code"} onFiles={handleQr} />
          {qr && (
            <button
              type="button"
              onClick={() => {
                setQr("");
                setSaved(false);
              }}
              className={dangerButton}
            >
              <Trash2 size={16} aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
        <FieldError id={`${qrId}-error`}>{qrError}</FieldError>
      </section>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAGE                                                                      */
/* -------------------------------------------------------------------------- */

const TABS = [
  { id: "rooms", label: "My rooms" },
  { id: "payments", label: "Payments" },
  { id: "details", label: "Payment details" },
];

export default function GharpetiDashboard({ user, onLogout }) {
  const { listingsForOwner, bookingForProperty, paymentsForOwner, payoutFor, storageError } =
    useData();
  const [tab, setTab] = useState("rooms");

  const listings = listingsForOwner(user.email);
  const payments = paymentsForOwner(user.email);
  const payout = payoutFor(user.email);
  const hasPayout = Boolean(payout && (payout.qr || payout.bank?.accountNumber || payout.wallet));

  const pending = payments.filter((payment) => payment.status === "pending").length;
  const thisMonth = monthKey();
  const confirmedThisMonth = payments
    .filter((payment) => payment.status === "confirmed" && payment.reviewedAt?.slice(0, 7) === thisMonth)
    .reduce((sum, payment) => sum + payment.amount, 0);
  const bookedCount = listings.filter((property) => bookingForProperty(property.id)).length;

  return (
    <PanelLayout
      user={user}
      onLogout={onLogout}
      title="Your rooms"
      subtitle="List rooms, set how you get paid, and confirm the rent your bhadawal send."
      actions={
        <a href="#/gharpeti/new" className={primaryButton}>
          <Plus size={17} className="text-[#D4AF37]" aria-hidden="true" />
          Add a room
        </a>
      }
    >
      <div className="space-y-6">
        {storageError && (
          <Alert tone="error" title="We couldn't save your latest changes">
            This browser's storage is full, likely because of large photos. Remove
            some photos or QR codes and try again.
          </Alert>
        )}

        {!hasPayout && (
          <Alert tone="notice" title="Add your payment details first">
            Bhadawal can't pay you until you add a QR code or bank account.{" "}
            <button
              type="button"
              onClick={() => setTab("details")}
              className={`rounded font-semibold underline underline-offset-4 ${interactive}`}
            >
              Add payment details
            </button>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Rooms listed" value={listings.length} icon={Building2} />
          <StatCard label="Rooms booked" value={bookedCount} icon={CalendarCheck} />
          <StatCard label="Payments to confirm" value={pending} icon={AlertCircle} />
          <StatCard label="Confirmed this month" value={`NPR ${formatPrice(confirmedThisMonth)}`} icon={Wallet} />
        </div>

        <div role="group" aria-label="Panel sections" className="flex flex-wrap gap-2">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${interactive} ${
                tab === item.id
                  ? "border-[#0B0B0B] bg-[#0B0B0B] text-white"
                  : "border-black/15 bg-white text-[#0B0B0B] hover:border-[#0B0B0B]"
              }`}
            >
              {item.label}
              {item.id === "payments" && pending > 0 && (
                <span className="ml-2 rounded-full bg-[#D4AF37] px-2 py-0.5 text-xs font-bold text-[#0B0B0B]">
                  {pending}
                </span>
              )}
            </button>
          ))}
        </div>

        <div>
          {tab === "rooms" && <RoomsTab listings={listings} />}
          {tab === "payments" && (
            <PaymentsTab
              payments={payments.map((payment) => ({ ...payment, ownerEmail: user.email }))}
            />
          )}
          {tab === "details" && <PayoutTab user={user} />}
        </div>
      </div>
    </PanelLayout>
  );
}