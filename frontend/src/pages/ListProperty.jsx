import React, { useId, useState } from "react";
import {
  ArrowLeft,
  Droplets,
  MessageSquare,
  Plus,
  ScrollText,
  Send,
  Trash2,
  Wallet,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useData } from "../data/store";
import {
  Alert,
  FieldError,
  FilePicker,
  PanelLayout,
  TextField,
  card,
  dangerButton,
  imageToDataUrl,
  inputClass,
  interactive,
  outlineButton,
  primaryButton,
} from "../components/ui";

const TYPES = ["Room", "Flat", "Apartment", "House"];
const FURNITURE_OPTIONS = [
  "Bed",
  "Reading table",
  "Chair",
  "Fan",
  "Cooler",
  "AC",
  "Electric bulb",
];
const ROOM_EXTRA_OPTIONS = [
  "Attached bathroom",
  "Kitchen slab",
  "Fridge",
  "Wardrobe",
  "Balcony",
  "Geyser",
  "Washing machine",
  "Parking",
];
const MAX_PHOTOS = 3;
const MAX_RULES = 12;

const SUGGESTED_RULES = [
  "No smoking inside the home.",
  "Quiet hours after 10 pm.",
  "No loud music or parties.",
  "Guests must be told to the owner in advance.",
  "Rent is due by the 7th of every month.",
  "No pets.",
];

const initialForm = (property) => ({
  title: property?.title || "",
  type: property?.type || "Room",
  location: property?.location || "",
  price: property?.price ? String(property.price) : "",
  beds: String(property?.beds || 1),
  baths: String(property?.baths || 1),
  area: property?.area ? String(property.area) : "",
  roomCount: String(property?.roomCount || 1),
  furnitureGiven: property?.furnitureGiven ||
    (property?.furnishing && property.furnishing !== "Unfurnished"
      ? [property.furnishing]
      : []),
  customFurniture: "",
  floor: property?.floor && property.floor !== "Not specified" ? property.floor : "",
  availableFrom: property?.availableFrom || "Immediately",
  description: property?.description || "",
  facilities: (property?.facilities || []).join(", "),
  electricityPerUnit: property?.extraCharges?.electricityPerUnit
    ? String(property.extraCharges.electricityPerUnit)
    : "",
  waterMonthly: property?.extraCharges?.waterMonthly
    ? String(property.extraCharges.waterMonthly)
    : "",
  wifiMonthly: property?.extraCharges?.wifiMonthly
    ? String(property.extraCharges.wifiMonthly)
    : "",
  wastageMonthly: property?.extraCharges?.wastageMonthly
    ? String(property.extraCharges.wastageMonthly)
    : "",
  secretMessage: property?.secretMessage || "",
});

const initialRoomOptions = (property, base) =>
  property?.roomOptions?.length
    ? property.roomOptions.map((option) => ({
        id: option.id,
        name: option.name || "Single room",
        price: String(option.price || ""),
        extraItems: (option.extraItems || option.facilities || []).filter(
          (item) => ROOM_EXTRA_OPTIONS.includes(item)
        ),
        customExtraItems: (option.extraItems || option.facilities || []).filter(
          (item) => !ROOM_EXTRA_OPTIONS.includes(item)
        ),
        customExtraItem: "",
        electricityPerUnit: option.extraCharges?.electricityPerUnit
          ? String(option.extraCharges.electricityPerUnit)
          : "",
        waterMonthly: option.extraCharges?.waterMonthly
          ? String(option.extraCharges.waterMonthly)
          : "",
        wifiMonthly: option.extraCharges?.wifiMonthly
          ? String(option.extraCharges.wifiMonthly)
          : "",
        wastageMonthly: option.extraCharges?.wastageMonthly
          ? String(option.extraCharges.wastageMonthly)
          : "",
      }))
    : [
        {
          id: `${base}-1`,
          name: "Room 1",
          price: "",
          facilities: "",
          extraItems: [],
          customExtraItems: [],
          customExtraItem: "",
          electricityPerUnit: "",
          waterMonthly: "",
          wifiMonthly: "",
          wastageMonthly: "",
        },
      ];

export default function ListProperty({ user, onLogout, propertyId = null }) {
  const {
    addListing,
    updateListing,
    payoutFor,
    getProperty,
    bookingsForProperty,
  } = useData();
  const base = useId();
  const photoId = useId();
  const ruleId = useId();
  const roomOptionBase = useId();
  const editingProperty = propertyId ? getProperty(propertyId) : null;
  const isEditing = Boolean(propertyId);
  const editDenied =
    isEditing &&
    (!editingProperty ||
      editingProperty.ownerEmail !== user.email ||
      bookingsForProperty(propertyId).length > 0);

  const payout = payoutFor(user.email);
  const hasPayout = Boolean(payout && (payout.qr || payout.bank?.accountNumber || payout.wallet));

  const [form, setForm] = useState(() => initialForm(editingProperty));
  const [roomOptions, setRoomOptions] = useState(() =>
    initialRoomOptions(editingProperty, roomOptionBase)
  );
  const [photos, setPhotos] = useState(() => editingProperty?.gallery || []);
  const [photoError, setPhotoError] = useState("");
  const [takesAdvance, setTakesAdvance] = useState(
    () => Boolean(editingProperty?.advance)
  );
  const [advanceMonths, setAdvanceMonths] = useState(
    () => String(editingProperty?.advance?.months || 1)
  );
  const [advanceNote, setAdvanceNote] = useState(
    () => editingProperty?.advance?.note || ""
  );
  const [rules, setRules] = useState(() => editingProperty?.rules || []);
  const [ruleDraft, setRuleDraft] = useState("");
  const [errors, setErrors] = useState({});

  const field = (name) => ({
    id: `${base}-${name}`,
    value: form[name],
    error: errors[name],
    onChange: (event) => {
      setForm((previous) => ({ ...previous, [name]: event.target.value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    },
  });

  const roomOptionField = (option, name) => ({
    id: `${option.id}-${name}`,
    value: option[name],
    error: errors[`${option.id}-${name}`],
    onChange: (event) => {
      setRoomOptions((previous) =>
        previous.map((item) =>
          item.id === option.id ? { ...item, [name]: event.target.value } : item
        )
      );
      setErrors((previous) => ({
        ...previous,
        [`${option.id}-${name}`]: undefined,
      }));
    },
  });

  const toggleFurniture = (item) => {
    setForm((previous) => ({
      ...previous,
      furnitureGiven: previous.furnitureGiven.includes(item)
        ? previous.furnitureGiven.filter((value) => value !== item)
        : [...previous.furnitureGiven, item],
    }));
  };

  const addCustomFurniture = () => {
    const item = form.customFurniture.trim();
    if (!item) return;
    setForm((previous) => ({
      ...previous,
      furnitureGiven: previous.furnitureGiven.some(
        (value) => value.toLowerCase() === item.toLowerCase()
      )
        ? previous.furnitureGiven
        : [...previous.furnitureGiven, item],
      customFurniture: "",
    }));
  };

  const toggleRoomExtra = (option, item) => {
    setRoomOptions((previous) =>
      previous.map((current) =>
        current.id === option.id
          ? {
              ...current,
              extraItems: current.extraItems.includes(item)
                ? current.extraItems.filter((value) => value !== item)
                : [...current.extraItems, item],
            }
          : current
      )
    );
  };

  const addCustomRoomExtra = (option) => {
    const item = option.customExtraItem.trim();
    if (!item) return;
    setRoomOptions((previous) =>
      previous.map((current) =>
        current.id === option.id
          ? {
              ...current,
              customExtraItems: current.customExtraItems.some(
                (value) => value.toLowerCase() === item.toLowerCase()
              )
                ? current.customExtraItems
                : [...current.customExtraItems, item],
              customExtraItem: "",
            }
          : current
      )
    );
  };

  const roomCountField = {
    id: `${base}-roomCount`,
    value: form.roomCount,
    error: errors.roomCount,
    onChange: (event) => {
      const raw = event.target.value;
      setForm((previous) => ({ ...previous, roomCount: raw }));
      const count = Math.floor(Number(raw));
      if (!raw || !Number.isFinite(count) || count < 1) return;
      setRoomOptions((previous) => {
        if (count <= previous.length) return previous.slice(0, count);
        return [
          ...previous,
          ...Array.from({ length: count - previous.length }, (_, index) => ({
            id: `${roomOptionBase}-${Date.now()}-${previous.length + index + 1}`,
            name: `Room ${previous.length + index + 1}`,
            price: "",
            extraItems: [],
            customExtraItems: [],
            customExtraItem: "",
            electricityPerUnit: "",
            waterMonthly: "",
            wifiMonthly: "",
            wastageMonthly: "",
          })),
        ];
      });
      setErrors((previous) => ({ ...previous, roomCount: undefined }));
    },
    onBlur: () => {
      const count = Math.max(1, Math.floor(Number(form.roomCount) || 1));
      setForm((previous) => ({ ...previous, roomCount: String(count) }));
      setRoomOptions((previous) => {
        if (count <= previous.length) return previous.slice(0, count);
        return [
          ...previous,
          ...Array.from({ length: count - previous.length }, (_, index) => ({
            id: `${roomOptionBase}-${Date.now()}-${previous.length + index + 1}`,
            name: `Room ${previous.length + index + 1}`,
            price: "",
            extraItems: [],
            customExtraItems: [],
            customExtraItem: "",
            electricityPerUnit: "",
            waterMonthly: "",
            wifiMonthly: "",
            wastageMonthly: "",
          })),
        ];
      });
    },
  };

  const addRoomOption = () => {
    const nextCount = Math.max(1, Number(form.roomCount) || 1) + 1;
    setForm((current) => ({ ...current, roomCount: String(nextCount) }));
    setRoomOptions((previous) => [
      ...previous,
      {
        id: `${roomOptionBase}-${Date.now()}-${previous.length + 1}`,
        name: `Room ${previous.length + 1}`,
        price: "",
        extraItems: [],
        customExtraItems: [],
        customExtraItem: "",
        electricityPerUnit: "",
        waterMonthly: "",
        wifiMonthly: "",
        wastageMonthly: "",
      },
    ]);
  };

  const removeRoomOption = (optionId) => {
    setRoomOptions((previous) =>
      previous.filter((item) => item.id !== optionId)
    );
    setForm((current) => ({
      ...current,
      roomCount: String(Math.max(1, Number(current.roomCount) - 1)),
    }));
  };

  /* ---- photos ---- */
  const handlePhotos = async (files) => {
    setPhotoError("");
    const room = MAX_PHOTOS - photos.length;
    if (files.length > room) setPhotoError(`You can add up to ${MAX_PHOTOS} photos.`);
    try {
      const added = await Promise.all(
        files.slice(0, room).map((file) => imageToDataUrl(file, { maxSize: 1100, quality: 0.8 }))
      );
      setPhotos((previous) => [...previous, ...added]);
    } catch (error) {
      setPhotoError(error.message);
    }
  };

  /* ---- rules ---- */
  const addRule = (text) => {
    const rule = text.trim();
    if (!rule) return;
    if (rules.length >= MAX_RULES) {
      setErrors((previous) => ({ ...previous, rules: `You can add up to ${MAX_RULES} rules.` }));
      return;
    }
    if (rules.some((item) => item.toLowerCase() === rule.toLowerCase())) return;
    setRules((previous) => [...previous, rule]);
    setErrors((previous) => ({ ...previous, rules: undefined }));
    setRuleDraft("");
  };

  if (editDenied) {
    return (
      <PanelLayout
        user={user}
        onLogout={onLogout}
        title="Edit unavailable"
        subtitle="A listing can only be edited when every room is vacant."
      >
        <Alert tone="notice" title="This listing is not available to edit">
          It may have been booked, is currently on rent, or does not belong to
          your account. End the tenancy first, then return to edit the listing.
        </Alert>
        <a href="#/gharpeti" className={`${outlineButton} mt-6`}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to my rooms
        </a>
      </PanelLayout>
    );
  }

  /* ---- submit ---- */
  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};
    const price = Number(form.price);
    const area = Number(form.area);

    if (!form.title.trim()) next.title = "Give your home a short title.";
    if (!form.location.trim()) next.location = "Enter the area and city, like Baneshwor, Kathmandu.";
    if (form.type !== "Room" && (!price || price < 500))
      next.price = "Enter the monthly rent in NPR.";
    if (form.type !== "Room" && (!area || area < 20))
      next.area = "Enter the size in square feet.";
    if (form.type === "Room" && (!Number(form.roomCount) || Number(form.roomCount) < 1))
      next.roomCount = "Enter how many single rooms are available.";
    if (form.type === "Room") {
      roomOptions.forEach((option) => {
        if (!Number(option.price) || Number(option.price) < 500)
          next[`${option.id}-price`] = "Enter this room's monthly rent in NPR.";
      });
    }
    if (form.description.trim().length < 30)
      next.description = "Describe the home in at least a couple of sentences.";
    if (rules.length === 0)
      next.rules = "Add at least one rule so bhadawal know what's expected before they book.";
    if (!hasPayout)
      next.payout = "Add your QR code or bank details first, so bhadawal can pay you after booking.";

    setErrors(next);
    const order = [
      "title",
      "location",
      "price",
      "roomCount",
      "area",
      "description",
      ...roomOptions.map((option) => `${option.id}-price`),
    ];
    const firstField = order.find((key) => next[key]);
    if (firstField)
      return document.getElementById(
        firstField.includes("-price") ? firstField : `${base}-${firstField}`
      )?.focus();
    if (next.rules) return document.getElementById(ruleId)?.focus();
    if (next.payout) return window.scrollTo({ top: 0, behavior: "smooth" });

    const normalizedRoomOptions =
      form.type === "Room"
        ? roomOptions.map((option) => ({
            id: option.id,
            name: option.name.trim() || "Single room",
            price: Number(option.price),
            facilities: [
              ...option.extraItems,
              ...option.customExtraItems,
            ],
            extraItems: [
              ...option.extraItems,
              ...option.customExtraItems,
            ],
            extraCharges:
              Number(option.electricityPerUnit) ||
              Number(option.waterMonthly) ||
              Number(option.wifiMonthly) ||
              Number(option.wastageMonthly)
                ? {
                    electricityPerUnit: Number(option.electricityPerUnit) || 0,
                    waterMonthly: Number(option.waterMonthly) || 0,
                    wifiMonthly: Number(option.wifiMonthly) || 0,
                    wastageMonthly: Number(option.wastageMonthly) || 0,
                  }
                : null,
          }))
        : [];

    const listingData = {
        title: form.title.trim(),
        type: form.type,
        location: form.location.trim(),
        price:
          form.type === "Room"
            ? Math.min(...normalizedRoomOptions.map((option) => option.price))
            : price,
        beds: Number(form.beds),
        baths: Number(form.baths),
        area: area || 0,
        roomCount: form.type === "Room" ? Number(form.roomCount) : 1,
        roomOptions: normalizedRoomOptions,
        furnishing: form.furnitureGiven.join(", ") || "Unfurnished",
        furnitureGiven: form.furnitureGiven,
        floor: form.floor.trim() || "Not specified",
        availableFrom: form.availableFrom.trim() || "Immediately",
        description: form.description.trim(),
        facilities: form.facilities
          .split(/[\n,]/)
          .map((item) => item.trim())
          .filter(Boolean),
        gallery: photos,
        rules,
        extraCharges:
          form.type !== "Room" &&
          (Number(form.electricityPerUnit) ||
            Number(form.waterMonthly) ||
            Number(form.wifiMonthly) ||
            Number(form.wastageMonthly))
            ? {
                electricityPerUnit: Number(form.electricityPerUnit) || 0,
                waterMonthly: Number(form.waterMonthly) || 0,
                wifiMonthly: Number(form.wifiMonthly) || 0,
                wastageMonthly: Number(form.wastageMonthly) || 0,
              }
            : null,
        secretMessage: form.secretMessage.trim() || "",
        advance: takesAdvance
          ? { months: Number(advanceMonths), note: advanceNote.trim() || null }
          : null,
      };
    const result = isEditing
      ? updateListing(propertyId, listingData, user.email)
      : { ok: true, listing: addListing(listingData, user.email) };
    if (!result.ok) {
      setErrors((previous) => ({ ...previous, submit: result.error }));
      return undefined;
    }
    const listing = result.listing;
    window.location.hash = `#/property/${listing.id}`;
    return undefined;
  };

  return (
    <PanelLayout
      user={user}
      onLogout={onLogout}
      title={isEditing ? "Edit room details" : "List a room"}
      subtitle={
        isEditing
          ? "Update your vacant listing. Changes are saved only while no room is booked or on rent."
          : "Tell bhadawal about your home, your house rules and how you collect rent."
      }
      actions={
        <a href="#/gharpeti" className={outlineButton}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to my rooms
        </a>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-3xl space-y-8">
        {errors.submit && (
          <Alert tone="error" title="Couldn't save your changes">
            {errors.submit}
          </Alert>
        )}
        {errors.payout && (
          <Alert tone="error" title="Payment details needed">
            {errors.payout}{" "}
            <a href="#/gharpeti" className="font-semibold underline underline-offset-4">
              Go to payment details
            </a>
          </Alert>
        )}
        {!hasPayout && !errors.payout && (
          <Alert tone="notice" title="Add your payment details before you list">
            You'll need a QR code or bank account so bhadawal can pay rent after
            they book.{" "}
            <a href="#/gharpeti" className="font-semibold underline underline-offset-4">
              Add them now
            </a>
          </Alert>
        )}

        {/* The home */}
        <section className={card} aria-labelledby={`${base}-home`}>
          <h2 id={`${base}-home`} className="text-lg font-bold text-[#0B0B0B]">
            The home
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField {...field("title")} label="Title" className="sm:col-span-2" placeholder="e.g. Sunny furnished room near the bus park" maxLength={70} />
            <TextField {...field("type")} label="Property type" as="select">
              {TYPES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </TextField>
            <TextField {...field("location")} label="Area and city" placeholder="Baneshwor, Kathmandu" />
            {form.type !== "Room" && (
              <TextField {...field("price")} label="Monthly rent (NPR)" type="number" inputMode="numeric" min="500" placeholder="12000" />
            )}
            {form.type === "Room" ? (
              <TextField
                {...roomCountField}
                label="Available single rooms"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                hint="The number of rooms available from this listing."
              />
            ) : (
              <>
                <TextField
                  {...field("area")}
                  label="Size (sq ft)"
                  type="number"
                  inputMode="numeric"
                  min="20"
                />
                <TextField {...field("beds")} label="Bedrooms" as="select">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </TextField>
              </>
            )}
            <TextField {...field("baths")} label="Bathrooms" as="select">
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </TextField>
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-semibold text-[#0B0B0B]">
                Furniture given
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {FURNITURE_OPTIONS.map((item) => (
                  <label
                    key={item}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-[#F5F5F5] px-3 py-2.5 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={form.furnitureGiven.includes(item)}
                      onChange={() => toggleFurniture(item)}
                      className="h-4 w-4 accent-[#0B0B0B]"
                    />
                    {item}
                  </label>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={form.customFurniture}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      customFurniture: event.target.value,
                    }))
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addCustomFurniture();
                    }
                  }}
                  placeholder="Write another furniture item"
                  className={`${inputClass} rounded-xl border border-[#8A8A8A] px-3.5 py-3`}
                />
                <button type="button" onClick={addCustomFurniture} className={outlineButton}>
                  <Plus size={16} aria-hidden="true" />
                  Add
                </button>
              </div>
              {form.furnitureGiven.some(
                (item) => !FURNITURE_OPTIONS.includes(item)
              ) && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {form.furnitureGiven
                    .filter((item) => !FURNITURE_OPTIONS.includes(item))
                    .map((item) => (
                      <li key={item} className="flex items-center gap-2 rounded-full bg-[#0B0B0B] px-3 py-1.5 text-xs text-white">
                        {item}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((previous) => ({
                              ...previous,
                              furnitureGiven: previous.furnitureGiven.filter(
                                (value) => value !== item
                              ),
                            }))
                          }
                          aria-label={`Remove ${item}`}
                        >
                          <X size={13} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                </ul>
              )}
            </div>
            <TextField {...field("floor")} label="Floor" optional placeholder="e.g. 2nd floor" />
            <TextField {...field("availableFrom")} label="Available from" hint='For example "Immediately" or "1 Baisakh".' />
            <TextField
              {...field("description")}
              label="Description"
              as="textarea"
              rows={5}
              className="sm:col-span-2"
              placeholder="What makes this home a good place to live? Mention the neighbourhood, light, water supply and anything bhadawal should know."
            />
            <TextField
              {...field("facilities")}
              label="Facilities"
              optional
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              placeholder="Attached bathroom, Wi-Fi ready, Parking"
              hint="Separate each one with a comma or a new line."
            />
          </div>
        </section>

        {form.type === "Room" && (
          <section className={card} aria-labelledby={`${base}-room-options`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id={`${base}-room-options`} className="text-lg font-bold text-[#0B0B0B]">
                  Single rooms
                </h2>
                <p className="mt-1 text-sm text-[#4A4A4A]">
                  Add each room separately so every room has its own rent, facilities and extra charges.
                </p>
              </div>
              <button type="button" onClick={addRoomOption} className={outlineButton}>
                <Plus size={16} aria-hidden="true" />
                Add another room
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {roomOptions.map((option, index) => (
                <div key={option.id} className="rounded-2xl border border-black/10 bg-[#F5F5F5] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-[#0B0B0B]">Room {index + 1}</h3>
                    {roomOptions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRoomOption(option.id)}
                        className={`rounded-md p-2 text-[#4A4A4A] hover:text-red-700 ${interactive}`}
                        aria-label={`Remove room ${index + 1}`}
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <TextField
                      {...roomOptionField(option, "name")}
                      label="Room name"
                      placeholder="e.g. Front room"
                    />
                    <TextField
                      {...roomOptionField(option, "price")}
                      label="Monthly rent (NPR)"
                      type="number"
                      inputMode="numeric"
                      min="500"
                    />
                    <div className="sm:col-span-2">
                      <p className="mb-2 text-sm font-semibold text-[#0B0B0B]">
                        Extra items given for this room
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {ROOM_EXTRA_OPTIONS.map((item) => (
                          <label
                            key={item}
                            className="flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm"
                          >
                            <input
                              type="checkbox"
                              checked={option.extraItems.includes(item)}
                              onChange={() => toggleRoomExtra(option, item)}
                              className="h-4 w-4 accent-[#0B0B0B]"
                            />
                            {item}
                          </label>
                        ))}
                      </div>
                      <div className="mt-3 flex gap-2">
                        <input
                          value={option.customExtraItem}
                          onChange={(event) =>
                            setRoomOptions((previous) =>
                              previous.map((current) =>
                                current.id === option.id
                                  ? { ...current, customExtraItem: event.target.value }
                                  : current
                              )
                            )
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              addCustomRoomExtra(option);
                            }
                          }}
                          placeholder="Write another item for this room"
                          className={`${inputClass} rounded-xl border border-[#8A8A8A] px-3.5 py-3`}
                        />
                        <button
                          type="button"
                          onClick={() => addCustomRoomExtra(option)}
                          className={outlineButton}
                        >
                          <Plus size={16} aria-hidden="true" />
                          Add
                        </button>
                      </div>
                      {option.customExtraItems.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {option.customExtraItems.map((item) => (
                            <li key={item} className="flex items-center gap-2 rounded-full bg-[#0B0B0B] px-3 py-1.5 text-xs text-white">
                              {item}
                              <button
                                type="button"
                                onClick={() =>
                                  setRoomOptions((previous) =>
                                    previous.map((current) =>
                                      current.id === option.id
                                        ? {
                                            ...current,
                                            customExtraItems:
                                              current.customExtraItems.filter(
                                                (value) => value !== item
                                              ),
                                          }
                                        : current
                                    )
                                  )
                                }
                                aria-label={`Remove ${item}`}
                              >
                                <X size={13} aria-hidden="true" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                  <p className="mt-5 text-sm font-semibold text-[#0B0B0B]">
                    Extra charges for this room
                  </p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <TextField
                      {...roomOptionField(option, "electricityPerUnit")}
                      label="Electricity per unit"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      icon={Zap}
                    />
                    <TextField
                      {...roomOptionField(option, "waterMonthly")}
                      label="Water per month"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      icon={Droplets}
                    />
                    <TextField
                      {...roomOptionField(option, "wifiMonthly")}
                      label="Wi-Fi per month"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      icon={Wifi}
                    />
                    <TextField
                      {...roomOptionField(option, "wastageMonthly")}
                      label="Wastage per month"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      icon={Trash2}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Extra charges / private message */}
        <section className={card} aria-labelledby={`${base}-charges`}>
          <h2 id={`${base}-charges`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
            <Wallet size={20} aria-hidden="true" />
            {form.type === "Room" ? "Private message" : "Extra charges"}{" "}
            {form.type !== "Room" && (
              <span className="text-sm font-normal text-[#4A4A4A]">(optional)</span>
            )}
          </h2>
          {form.type !== "Room" && (
            <>
              <p className="mt-1 text-sm text-[#4A4A4A]">
                Bhadawal will see these charges before booking and must accept them.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <TextField
                  {...field("electricityPerUnit")}
                  label="Electricity (NPR per unit)"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  icon={Zap}
                />
                <TextField
                  {...field("waterMonthly")}
                  label="Water (NPR per month)"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  icon={Droplets}
                />
                <TextField
                  {...field("wifiMonthly")}
                  label="Wi-Fi (NPR per month)"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  icon={Wifi}
                />
                <TextField
                  {...field("wastageMonthly")}
                  label="Wastage (NPR per month)"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  icon={Trash2}
                />
              </div>
            </>
          )}
          <TextField
            {...field("secretMessage")}
            label="Private message for booked bhadawal"
            optional
            as="textarea"
            rows={3}
            className="mt-4"
            icon={MessageSquare}
            maxLength={300}
            placeholder="e.g. Meet me at the blue gate. Use the side entrance and call when you arrive."
            hint="This message is only shown after a bhadawal books and pays."
          />
        </section>

        {/* Photos */}
        <section className={card} aria-labelledby={`${base}-photos`}>
          <h2 id={`${base}-photos`} className="text-lg font-bold text-[#0B0B0B]">
            Photos
          </h2>
          <p className="mt-1 text-sm text-[#4A4A4A]">
            Add up to {MAX_PHOTOS} clear photos. The first one is the cover.
          </p>
          {photos.length > 0 && (
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {photos.map((src, index) => (
                <li key={src.slice(-40) + index} className="relative">
                  <img src={src} alt={`Photo ${index + 1}`} className="aspect-[4/3] w-full rounded-xl border border-black/10 object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos((previous) => previous.filter((_, i) => i !== index))}
                    aria-label={`Remove photo ${index + 1}`}
                    className={`absolute right-2 top-2 rounded-full bg-white p-1.5 shadow-md hover:bg-[#F5F5F5] ${interactive}`}
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <FilePicker
              id={photoId}
              label={photos.length ? "Add more photos" : "Upload photos"}
              multiple
              disabled={photos.length >= MAX_PHOTOS}
              onFiles={handlePhotos}
            />
          </div>
          <FieldError id={`${photoId}-error`}>{photoError}</FieldError>
        </section>

        {/* Advance rent (optional) */}
        <section className={card} aria-labelledby={`${base}-advance`}>
          <h2 id={`${base}-advance`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
            <Wallet size={20} aria-hidden="true" />
            Advance rent <span className="text-sm font-normal text-[#4A4A4A]">(optional)</span>
          </h2>
          <p className="mt-1 text-sm text-[#4A4A4A]">
            Some owners collect rent in advance and treat it as the last month's
            rent when the bhadawal moves out. If you do, say so here and every
            bhadawal will see it before booking.
          </p>

          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm font-medium text-[#0B0B0B]">
            <input
              type="checkbox"
              checked={takesAdvance}
              onChange={(e) => setTakesAdvance(e.target.checked)}
              className="mt-0.5 h-4.5 w-4.5 shrink-0 rounded border-[#8A8A8A] accent-[#0B0B0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2"
            />
            I collect advance rent for this home
          </label>

          {takesAdvance && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TextField
                id={`${base}-adv-months`}
                label="Advance amount"
                as="select"
                value={advanceMonths}
                onChange={(e) => setAdvanceMonths(e.target.value)}
              >
                <option value="1">1 month's rent</option>
                <option value="2">2 months' rent</option>
                <option value="3">3 months' rent</option>
              </TextField>
              <div />
              <TextField
                id={`${base}-adv-note`}
                label="Note for bhadawal"
                optional
                as="textarea"
                rows={3}
                className="sm:col-span-2"
                maxLength={200}
                value={advanceNote}
                onChange={(e) => setAdvanceNote(e.target.value)}
                placeholder="e.g. The advance is kept as your last month's rent when you move out."
                hint="If you leave this blank, we'll show: “The advance is kept by the owner and counts as your last month's rent when you move out.”"
              />
            </div>
          )}
        </section>

        {/* Rules */}
        <section className={card} aria-labelledby={`${base}-rules`}>
          <h2 id={`${base}-rules`} className="flex items-center gap-2 text-lg font-bold text-[#0B0B0B]">
            <ScrollText size={20} aria-hidden="true" />
            Rules and regulations
          </h2>
          <p className="mt-1 text-sm text-[#4A4A4A]">
            Bhadawal see these on your home's page and must agree to them when
            they book.
          </p>

          {rules.length > 0 && (
            <ol className="mt-4 space-y-2">
              {rules.map((rule, index) => (
                <li
                  key={rule}
                  className="flex items-start justify-between gap-3 rounded-xl bg-[#F5F5F5] px-4 py-3 text-sm text-[#0B0B0B]"
                >
                  <span>
                    <span className="mr-2 font-bold text-[#8A6B14]">{index + 1}.</span>
                    {rule}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRules((previous) => previous.filter((item) => item !== rule))}
                    aria-label={`Remove rule ${index + 1}`}
                    className={`rounded-md p-1 text-[#4A4A4A] hover:text-red-700 ${interactive}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-4">
            <label htmlFor={ruleId} className="mb-1.5 block text-sm font-semibold text-[#0B0B0B]">
              Add a rule
            </label>
            <div className="flex gap-3">
              <div
                className={`flex-1 rounded-xl border bg-white px-3.5 py-3 transition-all duration-200 focus-within:ring-2 ${
                  errors.rules
                    ? "border-red-600 focus-within:ring-red-600/20"
                    : "border-[#8A8A8A] focus-within:border-[#0B0B0B] focus-within:ring-[#D4AF37]/50"
                }`}
              >
                <input
                  id={ruleId}
                  value={ruleDraft}
                  onChange={(e) => setRuleDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addRule(ruleDraft);
                    }
                  }}
                  maxLength={140}
                  placeholder="e.g. No guests after 9 pm"
                  aria-invalid={Boolean(errors.rules)}
                  aria-describedby={errors.rules ? `${ruleId}-error` : undefined}
                  className={inputClass}
                />
              </div>
              <button type="button" onClick={() => addRule(ruleDraft)} className={outlineButton}>
                <Plus size={16} aria-hidden="true" />
                Add
              </button>
            </div>
            <FieldError id={`${ruleId}-error`}>{errors.rules}</FieldError>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold text-[#4A4A4A]">Quick add</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {SUGGESTED_RULES.filter((rule) => !rules.includes(rule)).map((rule) => (
                <li key={rule}>
                  <button
                    type="button"
                    onClick={() => addRule(rule)}
                    className={`rounded-full border border-[#8A8A8A] bg-white px-3 py-1.5 text-xs font-medium text-[#0B0B0B] hover:border-[#0B0B0B] ${interactive}`}
                  >
                    + {rule}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              window.location.hash = "#/gharpeti";
            }}
            className={dangerButton}
          >
            Cancel
          </button>
          <button type="submit" className={primaryButton}>
            <Send size={17} className="text-[#D4AF37]" aria-hidden="true" />
            {isEditing ? "Save changes" : "Publish this room"}
          </button>
        </div>
      </form>
    </PanelLayout>
  );
}