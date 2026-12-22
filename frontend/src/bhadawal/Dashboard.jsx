import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Banknote,
  CalendarCheck,
  CheckCircle2,
  Home,
  Landmark,
  Loader2,
  MapPin,
  QrCode,
  ScrollText,
  Send,
  Smartphone,
  Wallet,
} from "lucide-react";
import {
  advanceSummary,
  formatPrice,
  roomOptionForBooking,
} from "../data/properties";
import { useData } from "../data/store";
import {
  Alert,
  CopyButton,
  FilePicker,
  PanelLayout,
  StatCard,
  StatusBadge,
  TextField,
  addMonths,
  card,
  formatDate,
  interactive,
  imageToDataUrl,
  monthKey,
  monthLabel,
  outlineButton,
  primaryButton,
} from "../components/ui";

/* -------------------------------------------------------------------------- */
/*  OWNER PAYMENT DETAILS (only shown once the room is booked)                */
/* -------------------------------------------------------------------------- */

function PayOwnerDetails({ payout, ownerName }) {
  if (!payout || (!payout.qr && !payout.bank?.accountNumber && !payout.wallet)) {
    return (
      <Alert tone="notice" title="Payment details not added yet">
        {ownerName} hasn't added a QR code or bank account yet. Message them
        from the home's page, then check back here.
      </Alert>
    );
  }

  const { qr, bank, wallet } = payout;
  const rows = bank?.accountNumber
    ? [
        ["Bank", bank.bankName],
        ["Account name", bank.accountName],
        ["Account number", bank.accountNumber, true],
        ["Branch", bank.branch],
      ].filter(([, value]) => value)
    : [];

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {qr && (
        <div className="rounded-xl border border-black/10 bg-[#F5F5F5] p-4 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#0B0B0B]">
            <QrCode size={17} aria-hidden="true" />
            Scan to pay
          </p>
          <img
            src={qr}
            alt={`${ownerName}'s payment QR code`}
            className="mx-auto mt-3 h-56 w-56 rounded-lg border border-black/10 bg-white object-contain"
          />
          <p className="mt-3 text-xs text-[#4A4A4A]">
            Open your banking or wallet app and scan this code.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {rows.length > 0 && (
          <div className="rounded-xl border border-black/10 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#0B0B0B]">
              <Landmark size={17} aria-hidden="true" />
              Bank transfer
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              {rows.map(([label, value, copy]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <dt className="text-[#4A4A4A]">{label}</dt>
                  <dd className="flex items-center gap-2 text-right font-semibold text-[#0B0B0B]">
                    {value}
                    {copy && <CopyButton value={value} label="account number" />}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {wallet && (
          <div className="rounded-xl border border-black/10 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#0B0B0B]">
              <Smartphone size={17} aria-hidden="true" />
              Mobile wallet
            </p>
            <p className="mt-2 flex items-center justify-between gap-3 text-sm font-semibold text-[#0B0B0B]">
              {wallet}
              <CopyButton value={wallet} label="wallet ID" />
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAY FORM                                                                  */
/* -------------------------------------------------------------------------- */

function PayForm({ booking, property, payments, payout }) {
  const { addPayment } = useData();

  // Months from move-in up to next month, minus months already paid or waiting.
  const monthOptions = useMemo(() => {
    const start = booking.moveInDate.slice(0, 7);
    const end = addMonths(monthKey(), 1);
    const taken = new Set(
      payments
        .filter((payment) => payment.type === "rent" && payment.status !== "rejected")
        .map((payment) => payment.month)
    );
    const list = [];
    for (let key = start; key <= end; key = addMonths(key, 1)) {
      if (!taken.has(key)) list.push(key);
    }
    return list;
  }, [booking.moveInDate, payments]);

  const advanceDone = payments.some(
    (payment) => payment.type === "advance" && payment.status !== "rejected"
  );
  const advanceDue = Boolean(property.advance) && !advanceDone;
  const quantity = Number(booking.quantity) || 1;
  const roomOption = roomOptionForBooking(property, booking);
  const bookingPrice = Number(booking.price) || roomOption?.price || property.price;
  const bookingExtraCharges =
    booking.extraCharges || roomOption?.extraCharges || property.extraCharges;
  const fixedExtra =
    ((Number(bookingExtraCharges?.waterMonthly) || 0) +
      (Number(bookingExtraCharges?.wifiMonthly) || 0) +
      (Number(bookingExtraCharges?.wastageMonthly) || 0)) *
    quantity;
  const advanceAmount = property.advance
    ? property.advance.months * bookingPrice * quantity + fixedExtra
    : 0;

  const methods = [
    payout?.qr && { id: "qr", label: "Scanned the QR code" },
    payout?.bank?.accountNumber && { id: "bank", label: "Bank transfer" },
    payout?.wallet && { id: "wallet", label: "Mobile wallet" },
  ].filter(Boolean);

  const [type, setType] = useState(advanceDue ? "advance" : "rent");
  const [month, setMonth] = useState(monthOptions[0] || "");
  const [method, setMethod] = useState(methods[0]?.id || "");
  const [reference, setReference] = useState("");
  const [slip, setSlip] = useState("");
  const [slipError, setSlipError] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // "idle" | "sending" | "sent"

  const formId = `pay-${booking.id}`;
  const effectiveType = type === "advance" && !advanceDue ? "rent" : type;
  const effectiveMonth = monthOptions.includes(month) ? month : monthOptions[0] || "";
  const amount =
    effectiveType === "advance"
      ? advanceAmount
      : bookingPrice * quantity + fixedExtra;

  if (methods.length === 0) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (effectiveType === "rent" && !effectiveMonth) next.month = "Choose the month you're paying for.";
    if (!method) next.method = "Choose how you paid.";
    if (reference.trim().length < 4 && !slip)
      next.reference = "Enter a transaction ID/reference or upload your payment slip.";
    setErrors(next);
    const first = ["month", "method", "reference"].find((key) => next[key]);
    if (first) return document.getElementById(`${formId}-${first}`)?.focus();

    setStatus("sending");
    // Replace with your API call when you add a backend.
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    addPayment({
      bookingId: booking.id,
      type: effectiveType,
      month: effectiveType === "rent" ? effectiveMonth : null,
      amount,
      method,
      reference: reference.trim(),
      slip,
      note: note.trim(),
    });
    setReference("");
    setSlip("");
    setNote("");
    setStatus("sent");
    return undefined;
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {status === "sent" && (
        <Alert tone="success" title="Payment submitted">
          Your owner will check it and confirm. You'll see the status in your
          payment history below.
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {property.advance && (
          <TextField
            id={`${formId}-type`}
            label="What are you paying for?"
            as="select"
            value={effectiveType}
            onChange={(e) => setType(e.target.value)}
          >
            {advanceDue && (
              <option value="advance">
                Advance rent ({property.advance.months} {property.advance.months === 1 ? "month" : "months"})
              </option>
            )}

            {bookingExtraCharges && (
              <Alert tone="notice" title="Accepted extra charges">
                <ul className="mt-2 space-y-1">
                  {bookingExtraCharges.electricityPerUnit > 0 && (
                    <li>
                      Electricity: NPR {formatPrice(bookingExtraCharges.electricityPerUnit)} per unit
                    </li>
                  )}
                  {bookingExtraCharges.waterMonthly > 0 && (
                    <li>
                      Water: NPR {formatPrice(bookingExtraCharges.waterMonthly)} per month per room
                    </li>
                  )}
                  {bookingExtraCharges.wifiMonthly > 0 && (
                    <li>
                      Wi-Fi: NPR {formatPrice(bookingExtraCharges.wifiMonthly)} per month per room
                    </li>
                  )}
                  {bookingExtraCharges.wastageMonthly > 0 && (
                    <li>
                      Wastage: NPR {formatPrice(bookingExtraCharges.wastageMonthly)} per month per room
                    </li>
                  )}
                </ul>
              </Alert>
            )}
            <option value="rent">Monthly rent</option>
          </TextField>
        )}

        {effectiveType === "rent" && (
          <TextField
            id={`${formId}-month`}
            label="Month"
            as="select"
            value={effectiveMonth}
            onChange={(e) => setMonth(e.target.value)}
            error={errors.month}
            disabled={monthOptions.length === 0}
          >
            {monthOptions.length === 0 && <option value="">All months are paid</option>}
            {monthOptions.map((key) => (
              <option key={key} value={key}>
                {monthLabel(key)}
              </option>
            ))}
          </TextField>
        )}

        <div>
          <p className="mb-1.5 text-sm font-semibold text-[#0B0B0B]">Amount to pay</p>
          <p className="rounded-xl bg-[#F5F5F5] px-3.5 py-3 text-sm font-bold text-[#0B0B0B]">
            NPR {formatPrice(amount)}
          </p>
        </div>

        <TextField
          id={`${formId}-method`}
          label="How did you pay?"
          as="select"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          error={errors.method}
        >
          {methods.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </TextField>
      </div>

      <TextField
        id={`${formId}-reference`}
        label="Transaction ID or reference"
        hint="Find this on your payment receipt or SMS. Your owner uses it to match your payment."
        value={reference}
        onChange={(e) => {
          setReference(e.target.value);
          setErrors((previous) => ({ ...previous, reference: undefined }));
        }}
        error={errors.reference}
        placeholder="e.g. 0AB12C3D"
        autoComplete="off"
      />

      <div className="rounded-xl border border-black/10 p-4">
        <p className="text-sm font-semibold text-[#0B0B0B]">
          Payment slip <span className="font-normal text-[#4A4A4A]">(optional)</span>
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#4A4A4A]">
          Upload a screenshot or photo if you don't have a transaction reference.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <FilePicker
            id={`${formId}-slip`}
            label={slip ? "Replace payment slip" : "Upload payment slip"}
            onFiles={async ([file]) => {
              if (!file) return;
              setSlipError("");
              try {
                setSlip(
                  await imageToDataUrl(file, {
                    maxSize: 1200,
                    quality: 0.86,
                  })
                );
                setErrors((previous) => ({
                  ...previous,
                  reference: undefined,
                }));
              } catch (error) {
                setSlipError(error.message);
              }
            }}
          />
          {slip && (
            <button
              type="button"
              onClick={() => setSlip("")}
              className={`rounded-lg text-sm font-semibold text-red-700 underline underline-offset-4 ${interactive}`}
            >
              Remove slip
            </button>
          )}
        </div>
        {slip && (
          <img
            src={slip}
            alt="Uploaded payment slip"
            className="mt-3 max-h-56 rounded-xl border border-black/10 object-contain"
          />
        )}
        {slipError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {slipError}
          </p>
        )}
      </div>

      <TextField
        id={`${formId}-note`}
        label="Note for your owner"
        optional
        as="textarea"
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={200}
      />

      <button
        type="submit"
        disabled={status === "sending" || (effectiveType === "rent" && monthOptions.length === 0)}
        className={primaryButton}
      >
        {status === "sending" ? (
          <>
            <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            Submitting…
          </>
        ) : (
          <>
            <Send size={17} className="text-[#D4AF37]" aria-hidden="true" />
            I've paid, submit for confirmation
          </>
        )}
      </button>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAYMENT HISTORY                                                           */
/* -------------------------------------------------------------------------- */

function PaymentHistory({ payments }) {
  if (payments.length === 0) {
    return <p className="text-sm text-[#4A4A4A]">You haven't made any payments yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <caption className="sr-only">Payment history</caption>
        <thead>
          <tr className="border-b border-black/10 text-xs text-[#4A4A4A]">
            <th scope="col" className="py-2 pr-4 font-semibold">For</th>
            <th scope="col" className="py-2 pr-4 font-semibold">Amount</th>
            <th scope="col" className="py-2 pr-4 font-semibold">Reference</th>
            <th scope="col" className="py-2 pr-4 font-semibold">Submitted</th>
            <th scope="col" className="py-2 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id} className="border-b border-black/5 align-top">
              <td className="py-3 pr-4 font-medium text-[#0B0B0B]">
                {payment.type === "advance" ? "Advance rent" : monthLabel(payment.month)}
              </td>
              <td className="py-3 pr-4">NPR {formatPrice(payment.amount)}</td>
              <td className="py-3 pr-4">
                <span className="font-mono text-xs">{payment.reference || "Payment slip"}</span>
                {payment.slip && (
                  <a
                    href={payment.slip}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 block text-xs font-semibold text-[#8A6B14] underline"
                  >
                    View submitted slip
                  </a>
                )}
              </td>
              <td className="py-3 pr-4">{formatDate(payment.createdAt)}</td>
              <td className="py-3">
                <StatusBadge status={payment.status} />
                {payment.status === "rejected" && payment.reason && (
                  <p className="mt-1 max-w-[200px] text-xs text-red-800">{payment.reason}</p>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ONE BOOKING                                                               */
/* -------------------------------------------------------------------------- */

function BookingSection({ booking }) {
  const { getProperty, payoutFor, paymentsForBooking } = useData();
  const property = getProperty(booking.propertyId);
  if (!property) return null;

  const payments = paymentsForBooking(booking.id);
  const payout = payoutFor(property.ownerEmail);
  const active = booking.status === "active";
  const payable = active || booking.status === "pending";
  const ownerName = property.owner?.name || "Your owner";
  const roomOption = roomOptionForBooking(property, booking);
  const bookingPrice = Number(booking.price) || roomOption?.price || property.price;
  const roomName = booking.roomName || roomOption?.name;

  const advancePaid = payments.find(
    (payment) => payment.type === "advance" && payment.status === "confirmed"
  );

  return (
    <article className={`${card} space-y-8`} aria-labelledby={`booking-${booking.id}`}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E5E5E5] text-[#6B6B6B]">
            {property.image ? (
              <img src={property.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <Home size={26} aria-hidden="true" />
            )}
          </span>
          <div>
            <h2 id={`booking-${booking.id}`} className="text-xl font-bold tracking-tight text-[#0B0B0B]">
              <a href={`#/property/${property.id}`} className={`rounded-md hover:underline ${interactive}`}>
                {property.title}
              </a>
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-[#4A4A4A]">
              <MapPin size={15} aria-hidden="true" />
              {property.location}
            </p>
            <p className="mt-1 text-sm text-[#4A4A4A]">
              Owner: <span className="font-semibold text-[#0B0B0B]">{ownerName}</span>
              {" · "}Move-in {formatDate(booking.moveInDate)}
            </p>
            {roomName && (
              <p className="mt-1 text-sm font-semibold text-[#8A6B14]">{roomName}</p>
            )}
          </div>
        </div>
        <div className="sm:text-right">
          <StatusBadge status={booking.status} />
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#0B0B0B]">
            NPR {formatPrice(bookingPrice * (Number(booking.quantity) || 1))}
            <span className="ml-1 text-sm font-medium text-[#4A4A4A]">/ month</span>
          </p>
        </div>
      </header>

      {!payable && (
        <Alert tone="info" title="This tenancy has ended">
          Your owner closed this booking{booking.endedAt ? ` on ${formatDate(booking.endedAt)}` : ""}.
        </Alert>
      )}

      {property.advance && (
        <Alert tone="notice" title="Advance rent">
          {advanceSummary(property.advance)}
          {advancePaid && (
            <span className="mt-1 block font-semibold">
              Your advance of NPR {formatPrice(advancePaid.amount)} is confirmed.
            </span>
          )}
        </Alert>
      )}

      {booking.status === "pending" && (
        <Alert tone="notice" title="Payment verification pending">
          Your room request is waiting for the Gharpeti to verify your payment.
          The room becomes occupied only after confirmation.
        </Alert>
      )}

      {booking.secretMessage && (
        <Alert tone="info" title="Message from your Gharpeti">
          {booking.secretMessage}
        </Alert>
      )}

      {payable && (
        <>
          <section aria-labelledby={`pay-to-${booking.id}`}>
            <h3 id={`pay-to-${booking.id}`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
              <Wallet size={20} aria-hidden="true" />
              Pay {ownerName}
            </h3>
            <p className="mb-4 mt-1 text-sm text-[#4A4A4A]">
              Pay your rent only to the details below. These are shown to you
              because you've booked this room.
            </p>
            <PayOwnerDetails payout={payout} ownerName={ownerName} />
          </section>

          <section aria-labelledby={`pay-form-${booking.id}`} className="border-t border-black/10 pt-8">
            <h3 id={`pay-form-${booking.id}`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
              <Banknote size={20} aria-hidden="true" />
              Record your payment
            </h3>
            <p className="mb-4 mt-1 text-sm text-[#4A4A4A]">
              After you pay, enter the receipt reference so your owner can
              confirm it.
            </p>
            <PayForm booking={booking} property={property} payments={payments} payout={payout} />
          </section>
        </>
      )}

      <section aria-labelledby={`history-${booking.id}`} className="border-t border-black/10 pt-8">
        <h3 id={`history-${booking.id}`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
          <CheckCircle2 size={20} aria-hidden="true" />
          Payment history
        </h3>
        <div className="mt-4">
          <PaymentHistory payments={payments} />
        </div>
      </section>

      {(property.rules || []).length > 0 && (
        <details className="border-t border-black/10 pt-6">
          <summary
            className={`flex cursor-pointer items-center gap-2 rounded-lg text-sm font-semibold text-[#0B0B0B] ${interactive}`}
          >
            <ScrollText size={18} aria-hidden="true" />
            House rules you agreed to
          </summary>
          <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm text-[#2C2C2C]">
            {property.rules.map((rule, index) => (
              <li key={`${index}-${rule}`}>{rule}</li>
            ))}
          </ol>
        </details>
      )}
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  PAGE                                                                      */
/* -------------------------------------------------------------------------- */

export default function BhadawalDashboard({ user, onLogout }) {
  const { bookingsForBhadawal, paymentsForBooking } = useData();
  const bookings = bookingsForBhadawal(user.email);
  const activeBookings = bookings.filter((booking) => booking.status === "active");

  const thisMonth = monthKey();
  let waiting = 0;
  let paidThisMonth = 0;
  bookings.forEach((booking) => {
    paymentsForBooking(booking.id).forEach((payment) => {
      if (payment.status === "pending") waiting += 1;
      if (payment.status === "confirmed" && payment.createdAt.slice(0, 7) === thisMonth)
        paidThisMonth += payment.amount;
    });
  });

  return (
    <PanelLayout
      user={user}
      onLogout={onLogout}
      title="Your rented room"
      subtitle="Pay your rent to your gharpeti and keep track of every payment in one place."
      actions={
        <a href="#/" className={outlineButton}>
          Browse more rentals
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      }
    >
      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#8A8A8A] bg-white px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F5F5] text-[#4A4A4A]">
            <CalendarCheck size={26} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-lg font-bold text-[#0B0B0B]">You haven't booked a room yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4A4A4A]">
            Find a home you like and choose "Book this room". Once you book, your
            gharpeti's payment details appear here and you pay your rent through
            this panel every month.
          </p>
          <a href="#/" className={`${primaryButton} mt-6`}>
            Browse rentals
            <ArrowRight size={17} className="text-[#D4AF37]" aria-hidden="true" />
          </a>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Active rooms" value={activeBookings.length} icon={Home} />
            <StatCard label="Payments waiting for owner" value={waiting} icon={Send} />
            <StatCard
              label="Confirmed this month"
              value={`NPR ${formatPrice(paidThisMonth)}`}
              icon={Banknote}
            />
          </div>

          {bookings
            .slice()
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((booking) => (
              <BookingSection key={booking.id} booking={booking} />
            ))}
        </div>
      )}
    </PanelLayout>
  );
}