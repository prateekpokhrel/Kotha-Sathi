import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const LANGUAGE_KEY = "kothasathi:language";

const translations = {
  "Browse rentals": "भाडा खोज्नुहोस्",
  "How it works": "यो कसरी काम गर्छ",
  "Why KothaSathi": "किन KothaSathi",
  "My panel": "मेरो प्यानल",
  "Log out": "लग आउट",
  "Log in": "लग इन",
  "List your property": "घर/कोठा सूचीकरण",
  "Open menu": "मेनु खोल्नुहोस्",
  "Close menu": "मेनु बन्द गर्नुहोस्",
  "Back to all rentals": "सबै भाडामा फर्कनुहोस्",
  "Rentals across Nepal": "नेपालभरिका भाडाहरू",
  "Find a rental you'll love coming home to.": "घर आएकै महसुस हुने भाडा खोज्नुहोस्।",
  "Browse rooms, flats and houses that fit your budget, then contact the owner directly.":
    "बजेटअनुसार कोठा, फ्लाट वा घर खोज्नुहोस् र मालिकसँग सीधै सम्पर्क गर्नुहोस्।",
  "Where do you want to live?": "तपाईं कहाँ बस्न चाहनुहुन्छ?",
  "What type of place?": "कुन प्रकारको घर चाहिन्छ?",
  "City or neighbourhood": "शहर वा टोल",
  "Search rentals": "भाडा खोज्नुहोस्",
  "Search by area, rent and type": "ठाउँ, भाडा र प्रकारबाट खोज्नुहोस्",
  "Talk to owners directly": "मालिकसँग सीधै कुरा गर्नुहोस्",
  "Your next home is waiting": "तपाईंको अर्को घर तयार छ",
  "New listings added by owners every week": "मालिकहरूले हरेक हप्ता नयाँ सूची थप्छन्",
  "What are you looking for?": "तपाईं के खोजिरहनु भएको छ?",
  "Pick a property type to see matching homes.":
    "मिल्ने घरहरू हेर्न सम्पत्ति प्रकार छान्नुहोस्।",
  "All properties": "सबै सम्पत्ति",
  "Rooms": "कोठाहरू",
  "Flats": "फ्लाटहरू",
  "Apartments": "अपार्टमेन्टहरू",
  "Houses": "घरहरू",
  "Any budget": "सबै बजेट",
  "Search by name or location": "नाम वा ठेगानाबाट खोज्नुहोस्",
  "Showing": "देखाउँदै",
  "of": "मध्ये",
  "homes": "घरहरू",
  "No rentals match your filters": "तपाईंका फिल्टरसँग कुनै भाडा मिल्दैन",
  "Try changing the area, type or budget.":
    "ठाउँ, प्रकार वा बजेट परिवर्तन गरी हेर्नुहोस्।",
  "Clear filters": "फिल्टर हटाउनुहोस्",
  "View property": "सम्पत्ति हेर्नुहोस्",
  "per month": "प्रति महिना",
  "Available": "उपलब्ध",
  "Available from": "उपलब्ध मिति",
  "About this home": "यो घरको बारेमा",
  "Facilities": "सुविधाहरू",
  "Rules and regulations": "नियम तथा शर्तहरू",
  "Advance rent": "अग्रिम भाडा",
  "Rent": "भाडा",
  "Monthly rent": "मासिक भाडा",
  "Rooms available": "उपलब्ध कोठाहरू",
  "Choose a room": "कोठा छान्नुहोस्",
  "Select a room": "कोठा छान्नुहोस्",
  "Confirm your booking": "बुकिङ पुष्टि गर्नुहोस्",
  "Move-in date": "बस्न सुरू गर्ने मिति",
  "Number of rooms": "कोठाको सङ्ख्या",
  "Extra charges": "अतिरिक्त शुल्क",
  "Electricity": "बिजुली",
  "Water": "पानी",
  "Wi-Fi": "वाइ-फाइ",
  "Wastage": "फोहोर व्यवस्थापन",
  "per unit": "प्रति एकाइ",
  "per month per room": "प्रति महिना प्रति कोठा",
  "I agree to the house rules": "म घरका नियमहरूसँग सहमत छु",
  "I accept the extra charges": "म अतिरिक्त शुल्क स्वीकार गर्छु",
  "Confirm booking": "बुकिङ पुष्टि गर्नुहोस्",
  "Cancel": "रद्द गर्नुहोस्",
  "Book this room": "यो कोठा बुक गर्नुहोस्",
  "Log in to book this room": "कोठा बुक गर्न लग इन गर्नुहोस्",
  "Available rooms": "उपलब्ध कोठाहरू",
  "Available single rooms": "उपलब्ध एकल कोठाहरू",
  "Furniture given": "दिइएको फर्निचर",
  "Extra items given for this room": "यो कोठाका लागि दिइएका अतिरिक्त सामान",
  "Write another furniture item": "अरू फर्निचर सामान लेख्नुहोस्",
  "Write another item for this room": "यो कोठाका लागि अरू सामान लेख्नुहोस्",
  "The number of rooms available from this listing.":
    "यो सूचीबाट उपलब्ध कोठाहरूको सङ्ख्या।",
  "You might also like": "तपाईंलाई यो पनि मनपरिन सक्छ",
  "Contact owner": "मालिकसँग सम्पर्क गर्नुहोस्",
  "Save": "सेभ गर्नुहोस्",
  "Saved": "सेभ भयो",
  "Share": "सेयर गर्नुहोस्",
  "Owner": "मालिक",
  "Member since": "सदस्य भएको मिति",
  "Phone": "फोन",
  "Loading listings": "सूची लोड हुँदैछ",
  "Search the way you think": "जस्तो सोच्नुहुन्छ त्यस्तै खोज्नुहोस्",
  "Know what you're getting": "के पाउने हो स्पष्ट रूपमा जान्नुहोस्",
  "Talk to the owner": "मालिकसँग कुरा गर्नुहोस्",
  "Whether you rent or let, it takes three steps":
    "भाडामा दिनु वा लिनु तीन चरणमा गर्नुहोस्",
  "For renters": "भाडामा लिनेहरूका लागि",
  "For owners": "मालिकहरूका लागि",
  "Explore": "अन्वेषण",
  "Find rooms": "कोठा खोज्नुहोस्",
  "Find flats": "फ्लाट खोज्नुहोस्",
  "Find houses": "घर खोज्नुहोस्",
  "List a property": "सम्पत्ति सूची गर्नुहोस्",
  "Manage listings": "सूची व्यवस्थापन",
  "Help centre": "सहायता केन्द्र",
  "Company": "कम्पनी",
  "About us": "हाम्रो बारेमा",
  "Contact us": "सम्पर्क गर्नुहोस्",
  "Privacy policy": "गोपनीयता नीति",
  "Terms & Conditions": "नियम तथा शर्तहरू",
  "All rights reserved.": "सबै अधिकार सुरक्षित।",
  "Made in Nepal.": "नेपालमा बनेको।",
  "Rooms, flats and houses across Nepal.": "नेपालभरिका कोठा, फ्लाट र घरहरू।",
  "Back to home": "मुख्य पृष्ठमा फर्कनुहोस्",
  "Email address": "इमेल ठेगाना",
  "Password": "पासवर्ड",
  "Forgot password?": "पासवर्ड बिर्सनुभयो?",
  "Sign in": "साइन इन",
  "Create account": "खाता बनाउनुहोस्",
  "Full name": "पूरा नाम",
  "Confirm password": "पासवर्ड पुष्टि गर्नुहोस्",
  "I am a": "म",
  "Bhadawal": "भाडावाल",
  "Gharpeti": "घरपति",
  "Continue": "अगाडि बढ्नुहोस्",
  "Submit": "पेश गर्नुहोस्",
  "Your rooms": "तपाईंका कोठाहरू",
  "List a room": "कोठा सूची गर्नुहोस्",
  "Add a room": "कोठा थप्नुहोस्",
  "Rooms listed": "सूचीबद्ध कोठाहरू",
  "Rooms booked": "बुक भएका कोठाहरू",
  "Active rooms": "सक्रिय कोठाहरू",
  "Payment history": "भुक्तानी इतिहास",
  "Pay rent": "भाडा तिर्नुहोस्",
  "Monthly payment": "मासिक भुक्तानी",
  "Status": "स्थिति",
  "Pending": "पेन्डिङ",
  "Confirmed": "पुष्टि भयो",
  "Rejected": "अस्वीकृत",
  "Title": "शीर्षक",
  "Area and city": "ठाउँ र शहर",
  "Property type": "सम्पत्ति प्रकार",
  "Description": "विवरण",
  "Photos": "फोटोहरू",
  "Publish this room": "यो कोठा प्रकाशित गर्नुहोस्",
  "Single rooms": "एकल कोठाहरू",
  "Add another room": "अर्को कोठा थप्नुहोस्",
  "Room name": "कोठाको नाम",
  "Facilities for this room": "यो कोठाका सुविधाहरू",
  "Extra charges for this room": "यो कोठाका अतिरिक्त शुल्क",
  "Electricity per unit": "प्रति एकाइ बिजुली",
  "Water per month": "प्रति महिना पानी",
  "Wi-Fi per month": "प्रति महिना वाइ-फाइ",
  "Wastage per month": "प्रति महिना फोहोर व्यवस्थापन",
  "Private message": "निजी सन्देश",
  "Optional": "ऐच्छिक",
  "No rooms available": "कुनै कोठा उपलब्ध छैन",
  "This room has been booked": "यो कोठा बुक भइसकेको छ",
  "You've booked this room": "तपाईंले यो कोठा बुक गर्नुभएको छ",
  "Go to my panel": "मेरो प्यानलमा जानुहोस्",
  "saved": "सेभ",
  "Switch to English": "अंग्रेजीमा बदल्नुहोस्",
  "Switch to Nepali": "नेपालीमा बदल्नुहोस्",
};

const LanguageContext = createContext(null);

const loadLanguage = () => {
  try {
    return window.localStorage.getItem(LANGUAGE_KEY) === "ne" ? "ne" : "en";
  } catch {
    return "en";
  }
};

const originalText = new WeakMap();
const originalAttributes = new WeakMap();

const translatedValues = new Set(Object.values(translations));

const translateNode = (node, language) => {
  const current = node.nodeValue;
  const trimmed = current.trim();
  if (!trimmed) return;
  const normalized = trimmed.replace(/\s+/g, " ");

  if (language === "ne") {
    const translated = translations[normalized];
    if (translated) {
      originalText.set(node, current);
      node.nodeValue = current.replace(trimmed, translated);
    }
  } else {
    const original = originalText.get(node);
    if (original && translatedValues.has(current.trim()))
      node.nodeValue = original;
  }
};

const translateAttribute = (element, attribute, language) => {
  const current = element.getAttribute(attribute);
  if (!current) return;
  const trimmed = current.trim();
  const normalized = trimmed.replace(/\s+/g, " ");
  let originals = originalAttributes.get(element);
  if (!originals) {
    originals = new Map();
    originalAttributes.set(element, originals);
  }

  if (language === "ne") {
    const translated = translations[normalized];
    if (translated) {
      originals.set(attribute, current);
      element.setAttribute(attribute, translated);
    }
  } else {
    const original = originals.get(attribute);
    if (original && translatedValues.has(normalized))
      element.setAttribute(attribute, original);
  }
};

const translateRoot = (root, language) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) translateNode(walker.currentNode, language);

  const elements =
    root.nodeType === Node.ELEMENT_NODE ? [root, ...root.querySelectorAll("*")] : [];
  elements.forEach((element) => {
    ["aria-label", "placeholder", "title", "alt"].forEach((attribute) =>
      translateAttribute(element, attribute, language)
    );
  });
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(loadLanguage);
  const languageRef = useRef(language);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // The selected language still works for the current session.
    }
  }, [language]);

  useLayoutEffect(() => {
    languageRef.current = language;
    document.documentElement.lang = language === "ne" ? "ne-NP" : "en";
    translateRoot(document.body, language);

    if (language === "ne") {
      const observer = new MutationObserver((mutations) => {
        const currentLanguage = languageRef.current;
        mutations.forEach((mutation) => {
          if (mutation.type === "characterData") {
            translateNode(mutation.target, currentLanguage);
          } else if (mutation.type === "attributes") {
            translateAttribute(
              mutation.target,
              mutation.attributeName,
              currentLanguage
            );
          } else {
            mutation.addedNodes.forEach((node) => {
              if (node.nodeType === Node.TEXT_NODE)
                translateNode(node, currentLanguage);
              else if (node.nodeType === Node.ELEMENT_NODE)
                translateRoot(node, currentLanguage);
            });
          }
        });
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["aria-label", "placeholder", "title", "alt"],
      });
      return () => observer.disconnect();
    }
    return undefined;
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage: () =>
        setLanguage((current) => (current === "en" ? "ne" : "en")),
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}

export function LanguageToggle({ dark = false }) {
  const { language, toggleLanguage } = useLanguage();
  const isNepali = language === "ne";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isNepali}
      aria-label={isNepali ? "Switch to English" : "Switch to Nepali"}
      onClick={toggleLanguage}
      className={`inline-flex shrink-0 items-center rounded-full border p-1 text-[10px] font-bold transition-colors ${
        dark
          ? "border-white/20 bg-white/10 text-white"
          : "border-black/15 bg-[#F5F5F5] text-[#0B0B0B]"
      }`}
    >
      <span
        className={`rounded-full px-2 py-1 transition-all ${
          !isNepali
            ? dark
              ? "bg-[#D4AF37] text-[#0B0B0B]"
              : "bg-[#0B0B0B] text-white"
            : "opacity-60"
        }`}
      >
        EN
      </span>
      <span
        className={`rounded-full px-2 py-1 transition-all ${
          isNepali
            ? dark
              ? "bg-[#D4AF37] text-[#0B0B0B]"
              : "bg-[#0B0B0B] text-white"
            : "opacity-60"
        }`}
      >
        नेपाली
      </span>
    </button>
  );
}
