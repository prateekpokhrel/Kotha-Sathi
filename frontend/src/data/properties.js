// Shared sample data for the home page and the property page.
// Replace this with your API response later. Phone numbers are placeholders.

const IMG = {
  room: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace",
  apartment: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
  house: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
  single: "https://images.unsplash.com/photo-1631679706909-1844bbd07221",
  flat: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea",
  living: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
};

const photo = (base, width = 1200) => `${base}?w=${width}`;

export const properties = [
  {
    id: 1,
    title: "Modern furnished room",
    location: "Baneshwor, Kathmandu",
    price: 12000,
    type: "Room",
    beds: 1,
    baths: 1,
    image: photo(IMG.room, 800),
    gallery: [photo(IMG.room), photo(IMG.living), photo(IMG.flat)],
    featured: true,
    ownerEmail: "sunita@example.com",
    rules: [
      "No smoking or alcohol inside the room.",
      "Quiet hours after 10 pm.",
      "Guests must be told to the owner in advance.",
      "Rent is due by the 7th of every month.",
    ],
    advance: { months: 1, note: "The advance is kept as your last month's rent when you move out." },
    area: 220,
    floor: "3rd floor",
    furnishing: "Fully furnished",
    availableFrom: "Immediately",
    description:
      "A bright, fully furnished room in the heart of Baneshwor, a short walk from shops, cafés and the main bus routes. The room comes with a bed, wardrobe, study desk and an attached bathroom with hot water. Ideal for a student or working professional who wants to move in without buying anything.",
    facilities: [
      "Attached bathroom",
      "24-hour hot water",
      "Wi-Fi ready",
      "Study desk and wardrobe",
      "Rooftop access",
      "Near public transport",
    ],
    owner: { name: "Sunita Shrestha", phone: "9800000001", memberSince: "2024" },
  },
  {
    id: 2,
    title: "Spacious 2BHK apartment",
    location: "Lakeside, Pokhara",
    price: 25000,
    type: "Apartment",
    beds: 2,
    baths: 2,
    image: photo(IMG.apartment, 800),
    gallery: [photo(IMG.apartment), photo(IMG.house), photo(IMG.living)],
    featured: true,
    ownerEmail: "bikram@example.com",
    rules: [
      "No loud music or parties.",
      "Pets are allowed, but keep common areas clean.",
      "Parking only in the marked space.",
      "Rent is due by the 5th of every month.",
    ],
    advance: { months: 1, note: null },
    area: 980,
    floor: "2nd floor",
    furnishing: "Semi-furnished",
    availableFrom: "From next month",
    description:
      "An airy two-bedroom apartment a few minutes from Phewa Lake. Both bedrooms have built-in wardrobes, the living room opens onto a balcony with mountain views, and the kitchen is fitted with cabinets and a chimney. Quiet street, with a safe parking space for one vehicle.",
    facilities: [
      "Balcony with mountain view",
      "Parking for one vehicle",
      "Modular kitchen",
      "Water storage tank",
      "24-hour security",
      "Pet friendly",
    ],
    owner: { name: "Bikram Gurung", phone: "9800000002", memberSince: "2023" },
  },
  {
    id: 3,
    title: "Peaceful family house",
    location: "Bharatpur, Chitwan",
    price: 30000,
    type: "House",
    beds: 3,
    baths: 2,
    image: photo(IMG.house, 800),
    gallery: [photo(IMG.house), photo(IMG.apartment), photo(IMG.flat)],
    featured: false,
    ownerEmail: "ramesh@example.com",
    rules: [
      "Keep the garden and boundary clean.",
      "No subletting without the owner's permission.",
      "Report any damage to the owner within 48 hours.",
      "Rent is due by the 10th of every month.",
    ],
    advance: null,
    area: 1650,
    floor: "Ground and first floor",
    furnishing: "Unfurnished",
    availableFrom: "Immediately",
    description:
      "A calm, well-kept family house with a private garden and a covered parking area. Three bedrooms, two bathrooms and a separate dining space make it comfortable for a family. Schools, a hospital and the main market are all within a ten-minute drive.",
    facilities: [
      "Private garden",
      "Covered parking",
      "Separate dining area",
      "Rainwater harvesting",
      "Boundary wall and gate",
      "Near schools and hospital",
    ],
    owner: { name: "Ramesh Adhikari", phone: "9800000003", memberSince: "2022" },
  },
  {
    id: 4,
    title: "Affordable single room",
    location: "Itahari, Sunsari",
    price: 6500,
    type: "Room",
    beds: 1,
    baths: 1,
    image: photo(IMG.single, 800),
    gallery: [photo(IMG.single), photo(IMG.room), photo(IMG.living)],
    featured: false,
    ownerEmail: "mina@example.com",
    rules: [
      "No cooking after 10 pm in the shared kitchen.",
      "Visitors are not allowed to stay overnight.",
      "Switch off lights and fans when leaving.",
      "Rent is due by the 5th of every month.",
    ],
    advance: null,
    area: 150,
    floor: "1st floor",
    furnishing: "Unfurnished",
    availableFrom: "Immediately",
    description:
      "A simple, clean single room at a budget-friendly rent, close to the Itahari bus park and local market. Shared kitchen access and a quiet household make it a good fit for students and people new to the city.",
    facilities: [
      "Shared kitchen",
      "Attached bathroom",
      "Electricity sub-meter",
      "Near bus park",
      "Quiet household",
    ],
    owner: { name: "Mina Rai", phone: "9800000004", memberSince: "2025" },
  },
  {
    id: 5,
    title: "Contemporary family flat",
    location: "Kumaripati, Lalitpur",
    price: 18000,
    type: "Flat",
    beds: 2,
    baths: 1,
    image: photo(IMG.flat, 800),
    gallery: [photo(IMG.flat), photo(IMG.living), photo(IMG.apartment)],
    featured: false,
    ownerEmail: "anita@example.com",
    rules: [
      "No smoking in the building.",
      "Do not block the lift or stairwell.",
      "Quiet hours after 10 pm.",
      "Rent is due by the 7th of every month.",
    ],
    advance: { months: 1, note: null },
    area: 720,
    floor: "4th floor (lift)",
    furnishing: "Semi-furnished",
    availableFrom: "From next month",
    description:
      "A modern two-bedroom flat in Kumaripati with natural light in every room and a lift in the building. The flat is close to Patan Durbar Square and the Ring Road, so commuting across the valley is easy.",
    facilities: [
      "Lift in building",
      "Covered bike parking",
      "Modular kitchen",
      "Backup water supply",
      "CCTV in common areas",
    ],
    owner: { name: "Anita Maharjan", phone: "9800000005", memberSince: "2023" },
  },
  {
    id: 6,
    title: "Premium city apartment",
    location: "New Road, Kathmandu",
    price: 35000,
    type: "Apartment",
    beds: 3,
    baths: 2,
    image: photo(IMG.house, 800),
    gallery: [photo(IMG.house), photo(IMG.living), photo(IMG.apartment)],
    featured: true,
    ownerEmail: "prakash@example.com",
    rules: [
      "No smoking or parties.",
      "Use basement parking only.",
      "Respect society rules for the lift and generator.",
      "Rent is due by the 1st of every month.",
    ],
    advance: { months: 2, note: "Two months' rent is collected in advance. The second month is adjusted against your last month's rent." },
    area: 1400,
    floor: "7th floor (lift)",
    furnishing: "Fully furnished",
    availableFrom: "Immediately",
    description:
      "A premium three-bedroom apartment right in the city centre, with a large living room, two bathrooms and city views from the balcony. Fully furnished with air conditioning in the master bedroom, a washing machine and a fitted kitchen.",
    facilities: [
      "City view balcony",
      "Air conditioning in master bedroom",
      "Washing machine",
      "Lift and generator backup",
      "24-hour security",
      "Basement parking",
    ],
    owner: { name: "Prakash Joshi", phone: "9800000006", memberSince: "2021" },
  },
];

// Sample payment details so the payment flow can be tried straight away.
// Real owners add their own QR code or bank account from their panel.
export const SAMPLE_PAYOUTS = {
  "sunita@example.com": {
    name: "Sunita Shrestha", phone: "9800000001", qr: "",
    bank: { bankName: "Nabil Bank", accountName: "Sunita Shrestha", accountNumber: "0000000000001", branch: "Baneshwor" },
    wallet: "9800000001 (eSewa)",
  },
  "bikram@example.com": {
    name: "Bikram Gurung", phone: "9800000002", qr: "",
    bank: { bankName: "Global IME Bank", accountName: "Bikram Gurung", accountNumber: "0000000000002", branch: "Lakeside" },
    wallet: "",
  },
  "ramesh@example.com": {
    name: "Ramesh Adhikari", phone: "9800000003", qr: "",
    bank: { bankName: "NIC Asia Bank", accountName: "Ramesh Adhikari", accountNumber: "0000000000003", branch: "Bharatpur" },
    wallet: "9800000003 (Khalti)",
  },
  "mina@example.com": {
    name: "Mina Rai", phone: "9800000004", qr: "",
    bank: { bankName: "Nepal Investment Mega Bank", accountName: "Mina Rai", accountNumber: "0000000000004", branch: "Itahari" },
    wallet: "",
  },
  "anita@example.com": {
    name: "Anita Maharjan", phone: "9800000005", qr: "",
    bank: { bankName: "Siddhartha Bank", accountName: "Anita Maharjan", accountNumber: "0000000000005", branch: "Kumaripati" },
    wallet: "",
  },
  "prakash@example.com": {
    name: "Prakash Joshi", phone: "9800000006", qr: "",
    bank: { bankName: "Himalayan Bank", accountName: "Prakash Joshi", accountNumber: "0000000000006", branch: "New Road" },
    wallet: "9800000006 (eSewa)",
  },
};

export const advanceSummary = (advance) =>
  advance
    ? `This owner collects ${advance.months} ${advance.months === 1 ? "month's" : "months'"} rent in advance. ${
        advance.note ||
        "The advance is kept by the owner and counts as your last month's rent when you move out."
      }`
    : "";

export const formatPrice = (price) => new Intl.NumberFormat("en-IN").format(price);

export const roomOptionsForProperty = (property) => {
  if (!property) return [];
  if (Array.isArray(property.roomOptions) && property.roomOptions.length > 0)
    return property.roomOptions;
  if (property.type !== "Room") return [];
  return [
    {
      id: "default",
      name: "Single room",
      price: Number(property.price) || 0,
      facilities: property.facilities || [],
      extraCharges: property.extraCharges || null,
    },
  ];
};

export const priceRangeForProperty = (property) => {
  const prices = roomOptionsForProperty(property)
    .map((option) => Number(option.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  if (property?.type !== "Room" || prices.length === 0)
    return { min: Number(property?.price) || 0, max: Number(property?.price) || 0 };
  return { min: Math.min(...prices), max: Math.max(...prices) };
};

export const priceRangeLabel = (property) => {
  const { min, max } = priceRangeForProperty(property);
  return min === max ? `NPR ${formatPrice(min)}` : `NPR ${formatPrice(min)} - ${formatPrice(max)}`;
};

export const roomOptionForBooking = (property, booking) => {
  if (!property || !booking) return null;
  const options = roomOptionsForProperty(property);
  return (
    options.find((option) => option.id === booking.roomOptionId) ||
    options.find((option) => Number(option.price) === Number(booking.price)) ||
    null
  );
};

export const getPropertyById = (id) =>
  properties.find((property) => property.id === Number(id));