import React from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LanguageToggle, useLanguage } from "../data/i18n";
import { Logo, interactiveDark } from "../components/ui";

const COPY = {
  en: {
    privacy: {
      title: "Privacy Policy",
      lastUpdated: "Last updated: 22 December 2026",
      intro:
        "This Privacy Policy explains how KothaSathi handles information in the current browser-based version of the platform.",
      sections: [
        {
          title: "1. Information we handle",
          text:
            "KothaSathi may handle account details such as name, email address, mobile number and role; listing details; booking details; payment references or slips; and payout details such as QR images, bank account details or mobile-wallet details.",
        },
        {
          title: "2. Where information is stored",
          text:
            "The current version is a front-end demonstration. Listings, bookings, payments, payout details and the logged-in account are stored in this browser's localStorage. They are not sent to a KothaSathi server by this version. Other people using the same browser profile may be able to access that information.",
        },
        {
          title: "3. How information is used",
          text:
            "Information is used only to provide the on-screen listing, booking, payment-ticket and owner-contact flow. Payment details are shown to a bhadawal only after a booking is created. KothaSathi does not currently collect rent or process payments.",
        },
        {
          title: "4. Information you should not enter",
          text:
            "Do not enter passwords, national-ID numbers, bank PINs, CVV codes, OTPs or other sensitive secrets in listing descriptions or messages. Never upload a payment slip containing information you do not want to share.",
        },
        {
          title: "5. Sharing and visibility",
          text:
            "Listing information is visible to visitors. A booking can expose the bhadawal's email and booking details to the listing owner. Payout details may be visible to the bhadawal who has booked the property. Users are responsible for deciding what information they share.",
        },
        {
          title: "6. Browser data and deletion",
          text:
            "You can delete locally stored data by clearing this site's browser storage. Clearing storage removes listings, bookings, payment records and account state from that browser. This action cannot be undone.",
        },
        {
          title: "7. Security and retention",
          text:
            "Local browser storage is not a secure server database and is not encrypted by KothaSathi. KothaSathi cannot guarantee that browser data will be protected from another person with access to the device or browser profile. Data remains until it is cleared or replaced.",
        },
        {
          title: "8. Changes and contact",
          text:
            "This policy may be updated when the platform changes. The 'Last updated' date will show the latest version. Before a public launch or a server-based release, KothaSathi should publish a real contact address and complete a privacy review under applicable Nepali law.",
        },
      ],
      notice:
        "This policy is a general platform notice, not legal advice. A qualified Nepali lawyer should review it before public launch or any real payment processing.",
    },
    terms: {
      title: "Terms & Conditions",
      lastUpdated: "Last updated: 22 December 2026",
      intro:
        "These Terms govern use of KothaSathi. By using the platform, creating an account or submitting a listing, you agree to these Terms.",
      sections: [
        {
          title: "1. Platform role",
          text:
            "KothaSathi is currently a non-commercial, non-profit information and listing platform. It helps gharpeti and bhadawal communicate and organize rental information. KothaSathi is not a landlord, tenant, broker, property manager, bank, payment processor or escrow provider.",
        },
        {
          title: "2. No property or user verification",
          text:
            "Listings, ownership, identity, photographs, availability, prices, facilities, house rules and payment details are provided by users. KothaSathi does not guarantee that they are accurate or complete. Users must inspect the property, verify ownership and identity, and confirm all terms before paying or moving in.",
        },
        {
          title: "3. Listings and booking requests",
          text:
            "Gharpeti must provide truthful, current information and only list property they are authorized to rent. Bhadawal must provide accurate information and must not make a booking for fraudulent or unlawful purposes. A booking request is not a signed rental agreement unless the parties separately agree to one.",
        },
        {
          title: "4. Payments and extra charges",
          text:
            "KothaSathi does not currently collect rent or process payments. Users arrange payment directly. Rent, advance rent, electricity, water, Wi-Fi, wastage and other charges must be confirmed directly between gharpeti and bhadawal. A payment reference or slip displayed in the app is not proof that money has been received.",
        },
        {
          title: "5. User conduct",
          text:
            "Users must not post false, misleading, abusive, discriminatory, threatening, stolen or unlawful content; impersonate another person; infringe intellectual-property rights; upload malware; attempt unauthorized access; or use the platform for fraud, harassment or illegal activity.",
        },
        {
          title: "6. User content and responsibility",
          text:
            "You retain responsibility for content you submit and confirm that you have the right to use it. You grant KothaSathi a limited right to display that content in the platform for the purpose of operating the listing and booking flow. You are responsible for your own communications and agreements.",
        },
        {
          title: "7. Safety and property inspection",
          text:
            "Meet in a safe place, inspect the property, verify documents and never pay before you are satisfied. KothaSathi does not provide safety, legal, financial or property-condition assurances.",
        },
        {
          title: "8. Availability and limitation of liability",
          text:
            "The platform is provided on an 'as is' and 'as available' basis. To the maximum extent permitted by law, KothaSathi is not liable for listing errors, unavailable rooms, disputes, loss, damage, fraud, payment loss, property defects, injury or any indirect or consequential loss arising from platform use.",
        },
        {
          title: "9. Indemnity",
          text:
            "To the extent permitted by law, you agree to defend and compensate KothaSathi from claims, losses or expenses caused by your unlawful use, your content, your breach of these Terms or your dispute with another user.",
        },
        {
          title: "10. Suspension, changes and governing law",
          text:
            "KothaSathi may limit or remove content or access when there is misuse, suspected fraud or a legal requirement. These Terms may change as the platform develops. They are governed by the laws of Nepal, and disputes will be handled by a court with proper jurisdiction in Nepal, subject to mandatory law.",
        },
        {
          title: "11. Contact and legal review",
          text:
            "For questions about these Terms or a reported problem, use the contact route provided by the platform when available. Before public launch or real payment processing, KothaSathi should obtain review from a qualified Nepali lawyer and publish a reliable contact address.",
        },
      ],
      notice:
        "These Terms are a general platform notice, not legal advice. A qualified Nepali lawyer should review them before public launch or any real payment processing.",
    },
  },
  ne: {
    privacy: {
      title: "गोपनीयता नीति",
      lastUpdated: "अन्तिम अपडेट: २०८३ मंसिर २२",
      intro:
        "यो गोपनीयता नीतिले KothaSathi को हालको ब्राउजर-आधारित संस्करणमा जानकारी कसरी प्रयोग हुन्छ भन्ने कुरा बताउँछ।",
      sections: [
        {
          title: "१. हामीले सम्हाल्ने जानकारी",
          text:
            "KothaSathi ले नाम, इमेल, मोबाइल नम्बर, भूमिका, सूची विवरण, बुकिङ विवरण, भुक्तानी संदर्भ वा स्लिप तथा QR, बैंक वा मोबाइल वालेट विवरण सम्हाल्न सक्छ।",
        },
        {
          title: "२. जानकारी कहाँ भण्डारण हुन्छ",
          text:
            "हालको संस्करण front-end demonstration हो। सूची, बुकिङ, भुक्तानी, भुक्तानी विवरण र logged-in अवस्था यो ब्राउजरको localStorage मा भण्डारण हुन्छ। यो संस्करणले ती जानकारी KothaSathi server मा पठाउँदैन। एउटै ब्राउजर प्रोफाइल प्रयोग गर्ने अन्य व्यक्तिलाई पनि जानकारी देखिन सक्छ।",
        },
        {
          title: "३. जानकारीको प्रयोग",
          text:
            "जानकारी सूची, बुकिङ, भुक्तानी टिकट र मालिक-सम्पर्क सुविधा दिन मात्र प्रयोग हुन्छ। भुक्तानी विवरण बुकिङ भएपछि भाडावाललाई देखाइन्छ। KothaSathi हाल भाडा संकलन वा भुक्तानी प्रसोधन गर्दैन।",
        },
        {
          title: "४. नलेख्नु पर्ने संवेदनशील जानकारी",
          text:
            "पासवर्ड, नागरिकता नम्बर, बैंक PIN, CVV, OTP वा अन्य गोप्य विवरण सूची वा सन्देशमा नलेख्नुहोस्। आफूले साझा गर्न नचाहेको जानकारी भएको भुक्तानी स्लिप अपलोड नगर्नुहोस्।",
        },
        {
          title: "५. साझा र दृश्यता",
          text:
            "सूची जानकारी आगन्तुकलाई देखिन्छ। बुकिङपछि भाडावालको इमेल र विवरण मालिकलाई देखिन सक्छ। भुक्तानी विवरण बुक गरेको भाडावाललाई देखिन सक्छ। के जानकारी साझा गर्ने निर्णय प्रयोगकर्ताको जिम्मेवारी हो।",
        },
        {
          title: "६. ब्राउजर डेटा मेटाउने",
          text:
            "यो साइटको browser storage खाली गरेपछि स्थानीय डेटा मेटिन्छ। यसले सूची, बुकिङ, भुक्तानी र account अवस्था हटाउँछ। यो कार्य उल्टाउन सकिँदैन।",
        },
        {
          title: "७. सुरक्षा र संरक्षण अवधि",
          text:
            "Local browser storage सुरक्षित server database होइन र KothaSathi ले यसलाई encryption गर्दैन। उपकरण वा ब्राउजर प्रोफाइल प्रयोग गर्ने व्यक्तिबाट डेटा सुरक्षित रहने ग्यारेन्टी छैन। डेटा मेटाइन्सम्म वा बदलिइन्सम्म रहन्छ।",
        },
        {
          title: "८. परिवर्तन र सम्पर्क",
          text:
            "प्लेटफर्म परिवर्तन हुँदा नीति अपडेट हुन सक्छ। Latest updated मिति हेर्नुहोस्। सार्वजनिक सुरूवात वा server-based संस्करण अघि वास्तविक सम्पर्क ठेगाना प्रकाशन र नेपाली कानूनअनुसार गोपनीयता समीक्षा गर्नुपर्छ।",
        },
      ],
      notice:
        "यो सामान्य प्लेटफर्म सूचना हो, कानुनी सलाह होइन। सार्वजनिक सुरूवात वा वास्तविक भुक्तानी प्रसोधन अघि योग्य नेपाली वकिलसँग समीक्षा गराउनुपर्छ।",
    },
    terms: {
      title: "नियम तथा शर्तहरू",
      lastUpdated: "अन्तिम अपडेट: २०८३ मंसिर २२",
      intro:
        "यी नियम KothaSathi प्रयोगमा लागु हुन्छन्। प्लेटफर्म प्रयोग, account बनाउने वा listing दिने मान्छे यी नियमसँग सहमत हुन्छ।",
      sections: [
        {
          title: "१. प्लेटफर्मको भूमिका",
          text:
            "KothaSathi हाल गैर-व्यावसायिक, गैर-नाफा सूचना र listing प्लेटफर्म हो। यसले घरपति र भाडावाललाई सम्पर्क र भाडा जानकारी व्यवस्थापन गर्न मद्दत गर्छ। KothaSathi घर मालिक, भाडावाल, दलाल, property manager, बैंक, payment processor वा escrow होइन।",
        },
        {
          title: "२. प्रयोगकर्ता वा सम्पत्ति प्रमाणीकरण छैन",
          text:
            "Listing, मालिकत्व, पहचान, फोटो, उपलब्धता, मूल्य, सुविधा, नियम र भुक्तानी विवरण प्रयोगकर्ताले दिन्छन्। KothaSathi तिनीहरू सत्य वा पूर्ण हुने ग्यारेन्टी गर्दैन। भुक्तानी वा बस्नुअघि सम्पत्ति जाँच, मालिकत्व र पहचान प्रमाणित गर्नुहोस्।",
        },
        {
          title: "३. सूची र बुकिङ अनुरोध",
          text:
            "घरपतिले सत्य र अद्यावधिक जानकारी दिनुपर्छ र अधिकार भएको सम्पत्ति मात्र दिनुपर्छ। भाडावालले सत्य जानकारी दिनुपर्छ र धोखाधडी वा गैरकानूनी उद्देश्यका लागि बुक नगर्नुपर्छ। छुट्टै written rental agreement नभएसम्म बुकिङ अनुरोध सम्झौता होइन।",
        },
        {
          title: "४. भुक्तानी र अतिरिक्त शुल्क",
          text:
            "KothaSathi हाल भाडा संकलन वा भुक्तानी प्रसोधन गर्दैन। प्रयोगकर्ताले सिधै भुक्तानी गर्छन्। भाडा, अग्रिम भाडा, बिजुली, पानी, वाइ-फाइ, फोहोर र अन्य शुल्क घरपति र भाडावालले सिधै पुष्टि गर्नुपर्छ। भुक्तानी reference वा slip ले पैसा प्राप्त भएको प्रमाण होइन।",
        },
        {
          title: "५. प्रयोगकर्ताको व्यवहार",
          text:
            "गलत, भ्रामक, अपमानजनक, भेदभावपूर्ण, धम्कीपूर्ण, चोरी वा गैरकानूनी सामग्री; अर्को व्यक्तिको impersonation; intellectual-property उल्लङ्घन; malware; unauthorized access; धोखाधडी, harassment वा अवैध काम गर्न पाइँदैन।",
        },
        {
          title: "६. प्रयोगकर्ता सामग्री र जिम्मेवारी",
          text:
            "तपाईंले दिनुभएको सामग्रीको जिम्मेवारी तपाईंमा हुन्छ र प्रयोग गर्ने अधिकार तपाईंसँग छ भन्ने पुष्टि गर्नुहोस्। Listing र booking सुविधाका लागि KothaSathi ले सामग्री देखाउने सीमित अधिकार पाउँछ। सम्पर्क र सम्झौताको जिम्मेवारी प्रयोगकर्तामा हुन्छ।",
        },
        {
          title: "७. सुरक्षा र सम्पत्ति निरीक्षण",
          text:
            "सुरक्षित ठाउँमा भेट्नुहोस्, सम्पत्ति जाँच गर्नुहोस्, कागजात प्रमाणित गर्नुहोस् र संतुष्ट नभएसम्म भुक्तानी नगर्नुहोस्। KothaSathi सुरक्षा, कानुनी, आर्थिक वा सम्पत्ति-अवस्था assurance दिँदैन।",
        },
        {
          title: "८. उपलब्धता र जिम्मेवारी सीमा",
          text:
            "प्लेटफर्म 'as is' र 'as available' आधारमा दिइन्छ। कानूनले अनुमति दिएको अधिकतम सीमा सम्म, listing त्रुटि, room उपलब्धता, विवाद, क्षति, धोखाधडी, भुक्तानी क्षति, सम्पत्ति defect, चोट वा indirect/consequential loss का लागि KothaSathi जिम्मेवार हुँदैन।",
        },
        {
          title: "९. क्षतिपूर्ति",
          text:
            "कानूनले अनुमति दिएको सीमा सम्म, तपाईंको अवैध प्रयोग, सामग्री, नियम उल्लङ्घन वा अर्को प्रयोगकर्तासँगको विवादले भएका claim, loss वा expense बाट KothaSathi लाई बचाउन सहमत हुनुहुन्छ।",
        },
        {
          title: "१०. प्रतिबन्ध, परिवर्तन र नेपाल कानून",
          text:
            "दुरुपयोग, suspected fraud वा कानुनी आवश्यकता हुँदा KothaSathi ले सामग्री वा access सीमित वा हटाउन सक्छ। प्लेटफर्म विकाससँग यी नियम परिवर्तन हुन सक्छन्। यी नियम नेपाल कानूनअनुसार हुनेछन् र विवाद नेपालमा उचित jurisdiction भएको अदालतमा सम्हालिनेछ।",
        },
        {
          title: "११. सम्पर्क र कानुनी समीक्षा",
          text:
            "यी नियम वा रिपोर्ट गरिएको समस्या बारे प्लेटफर्मले उपलब्ध गराएको सम्पर्क मार्ग प्रयोग गर्नुहोस्। सार्वजनिक सुरूवात वा वास्तविक भुक्तानी प्रसोधन अघि योग्य नेपाली वकिलसँग समीक्षा र विश्वसनीय सम्पर्क ठेगाना प्रकाशित गर्नुपर्छ।",
        },
      ],
      notice:
        "यी सामान्य प्लेटफर्म सूचना हुन्, कानुनी सलाह होइनन्। सार्वजनिक सुरूवात वा वास्तविक भुक्तानी प्रसोधन अघि योग्य नेपाली वकिलसँग समीक्षा गराउनुपर्छ।",
    },
  },
};

export default function LegalPage({ type = "privacy" }) {
  const { language } = useLanguage();
  const copy = COPY[language]?.[type] || COPY.en[type];

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#0B0B0B] antialiased">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B0B0B]/95 backdrop-blur">
        <nav
          aria-label="Primary"
          className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
        >
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageToggle dark />
            <a
              href="#/"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-white hover:text-[#D4AF37] ${interactiveDark}`}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Back to home</span>
            </a>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <article className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B0B0B] text-[#D4AF37]">
              <ShieldCheck size={24} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6B14]">
                KothaSathi
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                {copy.title}
              </h1>
              <p className="mt-2 text-sm text-[#4A4A4A]">
                {copy.lastUpdated}
              </p>
            </div>
          </div>

          <p className="mt-8 text-base leading-7 text-[#2C2C2C]">{copy.intro}</p>

          <div className="mt-8 space-y-8">
            {copy.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-bold text-[#0B0B0B]">{section.title}</h2>
                <p className="mt-2 text-base leading-7 text-[#2C2C2C]">{section.text}</p>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 p-4 text-sm leading-6 text-[#2C2C2C]">
            {copy.notice}
          </div>
        </article>
      </main>
    </div>
  );
}
