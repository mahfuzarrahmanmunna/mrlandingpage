import { fillTemplate } from "@/lib/format";

/**
 * Every fixed line of storefront copy, with its default wording.
 * Admin → Home page stores only the lines that differ from these defaults, so
 * new keys work without a database migration.
 *
 *  - {name}   is filled in by the site (price, colour, count…). An edited line may
 *             only use the placeholders its default uses.
 *  - *words*  shows the words in the gold accent colour (lines in RICH_KEYS only).
 *
 * Lines are grouped and labelled for the editor in components/admin/home-sections.ts.
 */
export const TEXT_DEFAULTS = {
  // Header
  headerOrder: "অর্ডার করুন",
  navTop: "ঘড়ি",
  navDetails: "বৈশিষ্ট্য",
  navEditions: "রঙ বাছাই",
  navOrder: "অর্ডার",
  navContact: "যোগাযোগ",

  // Hero / purchase panel
  quantityLabel: "পরিমাণ",
  colourLabel: "রঙ:",
  runningTotal: "মোট:",
  heroOrder: "এখনই অর্ডার করুন",
  soldOut: "স্টক শেষ",
  inStock: "স্টকে আছে",
  fewLeft: "মাত্র {count}টি বাকি",
  outOfStock: "এই মুহূর্তে স্টকে নেই",
  discountBadge: "{percent}% ছাড়",
  whatsappButton: "হোয়াটসঅ্যাপ",
  callButton: "কল করুন",
  heroCod: "আগে টাকা লাগবে না — ঘড়ি হাতে পেয়ে টাকা দিন",
  heroDelivery: "ডেলিভারি",
  free: "ফ্রি",
  heroDetailsLink: "সব বৈশিষ্ট্য দেখুন",

  // Gallery
  galleryTakeColour: "{name} — এই রঙটি নিন",
  gallerySamplePhoto: "নমুনা ছবি",
  gallerySample3d: "নমুনা ৩ডি ছবি — আসল পণ্য নয়",
  galleryVideo: "ভিডিও",
  gallery3d: "৩ডি",
  gallery3dStarting: "৩ডি ভিউ চালু হচ্ছে…",
  gallery3dLoading: "৩ডি লোড হচ্ছে · {percent}%",
  galleryVideoUnsupported: "আপনার ব্রাউজারে ভিডিও চলছে না।",

  // Features
  detailsEyebrow: "বৈশিষ্ট্য",
  detailsTitle: "কেন এই ঘড়িটি *ভালো?*",
  detailsUses: "যেখানে মানানসই",
  specsTitle: "ঘড়ির বিস্তারিত তথ্য",
  movementTitleQuartz: "কোয়ার্টজ মেশিন",
  movementTitle: "নির্ভুল মেশিন",
  movementText: "সময় ঠিক থাকে, কোনো ঝামেলা নেই।",
  dialTitleSize: "{size} মিমি ডায়াল",
  dialTitle: "মানানসই ডায়াল",
  dialTextThin: "মাত্র {thickness} মিমি পাতলা — শার্টের হাতার নিচে আরামে থাকে।",
  dialText: "বেশিরভাগ হাতে মানিয়ে যায়।",
  strapTitleSteel: "স্টিলের বেল্ট",
  strapTitleLeather: "চামড়ার বেল্ট",
  strapTitle: "মজবুত বেল্ট",
  strapText: "হাতের মাপ অনুযায়ী ছোট-বড় করা যায়।",
  calendarTitle: "বার ও তারিখ দেখায়",
  calendarText: "এক নজরে আজকের বার ও তারিখ দেখুন।",
  luminousTitle: "অন্ধকারে জ্বলে",
  luminousText: "রাতেও সহজে সময় দেখা যায়।",
  glassTitleSapphire: "স্যাফায়ার কাচ",
  glassTitle: "মজবুত কাচ",
  glassText: "সাধারণ কাচের চেয়ে সহজে দাগ পড়ে না।",
  waterTitle: "পানির ছিটায় সমস্যা নেই",
  waterText: "ঘাম ও হালকা বৃষ্টিতে ভয় নেই। তবে গোসল বা সাঁতারের সময় খুলে রাখুন।",

  // Colour selection
  editionsEyebrow: "রঙ বাছাই",
  editionsTitle: "আপনার পছন্দের *রঙটি বেছে নিন*",
  editionsTitleSingle: "আপনার ঘড়ি",
  editionsMax: "এই রঙের সর্বোচ্চ {count}টি অর্ডার করা যাবে।",
  editionsOrder: "{name} — অর্ডার করুন",

  // Order section
  orderEyebrow: "অর্ডার ফর্ম",
  orderTitle: "অর্ডার করতে নিচের *ফর্মটি পূরণ করুন*",
  orderIntro: "মাত্র ১ মিনিট লাগবে। অর্ডারের পর আমরা ফোন করে কনফার্ম করব — পণ্য হাতে পেয়ে টাকা দিন।",
  orderPoint1: "অগ্রিম টাকা লাগবে না",
  orderPoint2: "ফোনে কনফার্মেশন",
  orderPoint3: "পণ্য দেখে টাকা দিন",

  // Order form
  formOffline: "এই পেজটি এখন শুধু দেখার জন্য — এখান থেকে অর্ডার করা যাবে না। অর্ডার করতে আমাদের কল করুন।",
  formStep1: "আপনার তথ্য",
  formName: "আপনার নাম",
  formNamePlaceholder: "যেমন: মোঃ রহিম",
  formPhone: "মোবাইল নম্বর",
  formPhonePlaceholder: "যেমন: ০১৭১২৩৪৫৬৭৮",
  formPhoneHint: "অর্ডার কনফার্ম করতে এই নম্বরে কল করা হবে।",
  formStep2: "ডেলিভারি ঠিকানা",
  formAddress: "সম্পূর্ণ ঠিকানা",
  formAddressPlaceholder: "বাসা নং, রোড, এলাকা, থানা",
  formCity: "জেলা / শহর",
  formCityPlaceholder: "যেমন: ঢাকা",
  formZone: "ডেলিভারি এলাকা",
  formNoZones: "ডেলিভারি এলাকা এখনো যোগ করা হয়নি। অর্ডার করতে আমাদের কল করুন।",
  formNote: "অতিরিক্ত নোট",
  formNotePlaceholder: "ডেলিভারির নির্দেশনা, কখন কল করবেন…",
  formOptional: "ঐচ্ছিক",
  formStep3: "টাকা পরিশোধ",
  formCodTitle: "হাতে পেয়ে টাকা দিন",
  formCodText: "আগে কোনো টাকা লাগবে না। ঘড়ি হাতে পেয়ে কুরিয়ারকে টাকা দিন।",
  formPaymentOff: "এই মুহূর্তে অনলাইনে অর্ডার নেওয়া যাচ্ছে না। অর্ডার করতে আমাদের কল করুন।",
  formSubmit: "অর্ডার কনফার্ম করুন · {total}",
  formSubmitSoldOut: "এই রঙটি স্টকে নেই",
  formSubmitting: "অর্ডার হচ্ছে…",
  formProcessingTitle: "আপনার অর্ডার প্রসেস হচ্ছে…",
  formProcessingText: "অনুগ্রহ করে পেজটি বন্ধ করবেন না বা আবার চাপবেন না।",
  formAfterNote: "অর্ডারের পর আমরা ফোন করে কনফার্ম করব।",
  formPrivacyNote: "আপনার তথ্য শুধু অর্ডার ও ডেলিভারির জন্য ব্যবহার করা হবে।",

  // Order summary
  summaryTitle: "আপনার অর্ডার",
  summaryPrice: "পণ্যের দাম",
  summaryDelivery: "ডেলিভারি চার্জ",
  summaryChooseZone: "এলাকা বাছাই করুন",
  summaryDiscount: "ছাড়",
  summaryTotal: "সর্বমোট",

  // Order confirmation
  successCod: "অর্ডার গ্রহণ করা হয়েছে",
  successPaid: "পেমেন্ট সম্পন্ন হয়েছে",
  successOther: "অর্ডার সম্পন্ন হয়েছে",
  successThanks: "ধন্যবাদ, {name}!",
  successTextCod: "আপনার অর্ডারটি আমরা পেয়েছি। পাঠানোর আগে আমাদের টিম আপনাকে ফোন করে কনফার্ম করবে। পণ্য হাতে পেয়ে টাকা দেবেন।",
  successTextOther: "আপনার অর্ডারটি আমরা পেয়েছি, শীঘ্রই কনফার্ম করা হবে।",
  successNumber: "অর্ডার নম্বর",
  successTotal: "মোট টাকা",
  successPayCod: "হাতে পেয়ে টাকা দেবেন",
  successPayOnline: "অনলাইনে পরিশোধ",
  successNext: "এরপর কী হবে",
  successStep1: "আমরা আপনার মোবাইলে কল করে অর্ডার কনফার্ম করব।",
  successStep2: "ঘড়িটি প্যাক করে কুরিয়ারে পাঠানো হবে।",
  successStep3Cod: "পার্সেল হাতে পেয়ে কুরিয়ারকে টাকা দিন।",
  successStep3Other: "আপনার ঠিকানায় পার্সেল বুঝে নিন।",
  successKeep: "এই অর্ডার নিয়ে কোনো প্রশ্ন থাকলে অর্ডার নম্বরটি সংরক্ষণ করুন।",
  successAgain: "আবার ঘড়িটি দেখুন",

  // Why choose us
  whyEyebrow: "কেন আমরা",
  whyTitle: "কেন *{brand}* থেকে কিনবেন?",
  testimonialsEyebrow: "গ্রাহকদের মতামত",
  testimonialsTitle: "যারা ইতিমধ্যে কিনেছেন",

  // Final call to action
  finalTitle: "আজই অর্ডার করুন",
  finalText: "ঘরে বসেই ঘড়িটি হাতে পান।",
  finalCod: "পণ্য হাতে পেয়ে টাকা পরিশোধ করুন।",
  finalOrder: "অর্ডার করুন",
  finalColours: "রঙ দেখুন",

  // Footer
  footerWhatsapp: "হোয়াটসঅ্যাপ",
  footerWhatsappMessage: "আসসালামু আলাইকুম, {brand}",
  enquiryEyebrow: "কোনো প্রশ্ন আছে?",
  enquiryTitle: "আপনার নম্বর দিন — আমরা কল করব।",
  enquiryName: "নাম",
  enquiryPhone: "মোবাইল নম্বর",
  enquiryPhonePlaceholder: "যেমন: ০১৭১২৩৪৫৬৭৮",
  enquiryQuestion: "আপনার প্রশ্ন",
  enquirySubmit: "কল ব্যাক চাই",
  enquirySending: "পাঠানো হচ্ছে…",
  enquirySentTitle: "ধন্যবাদ — আমরা শীঘ্রই যোগাযোগ করব।",
  enquirySentText: "আপনার দেওয়া নম্বরে আমাদের টিম কল করবে।",
  policiesEyebrow: "নীতিমালা",
  policyShipping: "ডেলিভারি নীতি",
  policyReturns: "রিটার্ন ও এক্সচেঞ্জ",
  policyWarranty: "ওয়ারেন্টি",
  policyPrivacy: "গোপনীয়তা নীতি",
  copyright: "© {year} {brand}। সর্বস্বত্ব সংরক্ষিত।",
  currencyNote: "সব দাম টাকায় ({symbol})।",

  // Mobile sticky bar
  stickyOrder: "অর্ডার করুন",

  // Shown instead of the page when there is no active product
  emptyTitle: "নতুন ঘড়ি শীঘ্রই আসছে",
  emptyText: "আমাদের পরবর্তী ঘড়িটি প্রস্তুত হচ্ছে। একটু পরে আবার দেখুন।",

  // Error messages. Defaults must match the wording produced by the validation
  // schemas and API routes, because errorText() looks messages up by their default.
  errName: "আপনার নাম লিখুন।",
  errNameLong: "নামটি অনেক বড় হয়ে গেছে।",
  errPhone: "মোবাইল নম্বর লিখুন।",
  errPhoneInvalid: "সঠিক মোবাইল নম্বর দিন, যেমন: ০১৭১২৩৪৫৬৭৮",
  errAddress: "পুরো ঠিকানা লিখুন (বাসা, রোড, এলাকা)।",
  errAddressLong: "ঠিকানাটি অনেক বড় হয়ে গেছে।",
  errCity: "জেলা বা শহরের নাম লিখুন।",
  errCityLong: "জেলা/শহরের নাম অনেক বড়।",
  errZone: "ডেলিভারি এলাকা বেছে নিন।",
  errEmail: "সঠিক ইমেইল দিন।",
  errQuantity: "পরিমাণ সঠিক নয়।",
  errField: "তথ্যটি সঠিক নয়।",
  errFixAndRetry: "লাল চিহ্নিত ঘরগুলো ঠিক করে আবার চেষ্টা করুন।",
  errFix: "লাল চিহ্নিত ঘরগুলো ঠিক করুন।",
  errUnknown: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
  errOrderNetwork: "নেটওয়ার্ক সমস্যা — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন। একই অর্ডার দুইবার হবে না।",
  errBadRequest: "অনুরোধটি সঠিক নয়।",
  errTooLarge: "তথ্য অনেক বেশি হয়ে গেছে।",
  errOrderVerify: "আপনার অর্ডারটি যাচাই করা যায়নি। কয়েক সেকেন্ড পর আবার চেষ্টা করুন অথবা আমাদের কল করুন।",
  errOrderTooMany: "অনেকবার চেষ্টা করা হয়েছে। কয়েক মিনিট পর আবার চেষ্টা করুন অথবা সরাসরি আমাদের কল করুন।",
  errOrderFailed: "এই মুহূর্তে অর্ডার নেওয়া যায়নি। আবার চেষ্টা করুন অথবা আমাদের কল করুন।",
  errStoreOffline: "অনলাইনে অর্ডার এখনো চালু হয়নি। অর্ডার করতে আমাদের কল করুন।",
  errProductGone: "এই ঘড়িটি এখন আর পাওয়া যাচ্ছে না।",
  errNoZones: "ডেলিভারি এলাকা এখনো যোগ করা হয়নি। অর্ডার করতে আমাদের কল করুন।",
  errOnlinePayment: "অনলাইন পেমেন্ট চালু নেই। পণ্য হাতে পেয়ে টাকা দিন।",
  errOrdersPaused: "এই মুহূর্তে অর্ডার নেওয়া যাচ্ছে না। আমাদের কল করুন।",
  errColourGone: "এই রঙটি এখন আর পাওয়া যাচ্ছে না।",
  errMaxQuantity: "একবারে সর্বোচ্চ {count}টি অর্ডার করা যাবে।",
  errPriceChanged: "দাম এইমাত্র পরিবর্তন হয়েছে। অর্ডারটি আবার দেখে নিন।",
  errOnlyLeft: "এই রঙের মাত্র {count}টি বাকি আছে।",
  errJustSoldOut: "এই রঙটি এইমাত্র শেষ হয়ে গেছে।",
  errLeadFailed: "আপনার বার্তা পাঠানো যায়নি।",
  errLeadNetwork: "নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন।",
  errLeadTooMany: "অনেকবার চেষ্টা করা হয়েছে। একটু পরে আবার চেষ্টা করুন।",
  errLeadVerify: "আপনার অনুরোধটি যাচাই করা যায়নি। কয়েক সেকেন্ড পর আবার চেষ্টা করুন।",
  errLeadOffline: "এখন বার্তা পাঠানো যাচ্ছে না। সরাসরি আমাদের কল করুন।",
  errLeadRetry: "বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।",

  // Read aloud by screen readers / shown as tooltips
  a11ySkip: "মূল অংশে যান",
  a11yToTop: "উপরে যান",
  a11yPageNav: "পেজের অংশ",
  a11yMenuOpen: "মেনু খুলুন",
  a11yMenuClose: "মেনু বন্ধ করুন",
  a11yOldPrice: "আগের দাম",
  a11yQuantityLess: "পরিমাণ কমান",
  a11yQuantityMore: "পরিমাণ বাড়ান",
  a11yWhatsappOrder: "হোয়াটসঅ্যাপে অর্ডার করুন (হোয়াটসঅ্যাপ খুলবে)",
  a11yNoPhoto: "ছবি নেই",
  a11yPhotoSlider: "ছবির স্লাইড",
  a11yPhotos: "{product} — ছবি",
  a11yPhotoPrevious: "আগের ছবি",
  a11yPhotoNext: "পরের ছবি",
  a11ySlidePlay: "স্লাইড চালু করুন",
  a11ySlidePause: "স্লাইড থামান",
  a11yPhotoPick: "ছবি বাছাই করুন",
  a11yPhotoNumber: "{total}টির মধ্যে {number} নম্বর ছবি",
  a11yWatchVideo: "ভিডিও দেখুন",
  a11yView3d: "৩ডি-তে দেখুন",
  a11yViewSample3d: "নমুনা ৩ডি ছবি দেখুন",
  a11yModel3d: "ঘড়ির ৩ডি ছবি — ঘুরিয়ে দেখুন",
  a11yModelSample3d: "নমুনা ৩ডি ঘড়ি",
  a11yTrust: "আমাদের সেবা",
  a11yColourPick: "রঙ বাছাই করুন",
  a11yQuantityCount: "({count}টি)",
  a11ySummary: "অর্ডার সারাংশ",
  a11ySocial: "সোশ্যাল মিডিয়া",
  a11yFacebook: "ফেসবুক",
  a11yInstagram: "ইনস্টাগ্রাম",
  a11yTiktok: "টিকটক",
  a11yYoutube: "ইউটিউব",
  a11yContactNav: "যোগাযোগ করুন",
  a11yFloatingWhatsapp: "হোয়াটসঅ্যাপে কথা বলুন",
  a11yFloatingMessenger: "মেসেঞ্জারে মেসেজ দিন",
} as const;

export type TextKey = keyof typeof TEXT_DEFAULTS;
/** Owner overrides only; a missing key means "use the default". */
export type SiteTexts = Partial<Record<TextKey, string>>;

export const TEXT_KEYS = Object.keys(TEXT_DEFAULTS) as TextKey[];
export const TEXT_MAX = 400;

/** Lines that support *accent* words. */
export const RICH_KEYS: ReadonlySet<TextKey> = new Set(["detailsTitle", "editionsTitle", "editionsTitleSingle", "orderTitle", "whyTitle"]);

/** Lines the owner may blank out to remove them from the page. Everything else needs some text. */
export const OPTIONAL_KEYS: ReadonlySet<TextKey> = new Set([
  "heroCod",
  "heroDetailsLink",
  "detailsEyebrow",
  "specsTitle",
  "movementTitleQuartz",
  "movementTitle",
  "movementText",
  "dialTitleSize",
  "dialTitle",
  "dialTextThin",
  "dialText",
  "strapTitleSteel",
  "strapTitleLeather",
  "strapTitle",
  "strapText",
  "calendarTitle",
  "calendarText",
  "luminousTitle",
  "luminousText",
  "glassTitleSapphire",
  "glassTitle",
  "glassText",
  "waterTitle",
  "waterText",
  "editionsEyebrow",
  "orderEyebrow",
  "orderIntro",
  "orderPoint1",
  "orderPoint2",
  "orderPoint3",
  "formNamePlaceholder",
  "formPhonePlaceholder",
  "formPhoneHint",
  "formAddressPlaceholder",
  "formCityPlaceholder",
  "formNotePlaceholder",
  "formOptional",
  "formCodText",
  "formProcessingText",
  "formAfterNote",
  "formPrivacyNote",
  "successKeep",
  "whyEyebrow",
  "testimonialsEyebrow",
  "finalText",
  "finalCod",
  "enquiryEyebrow",
  "enquiryPhonePlaceholder",
  "enquirySentText",
  "policiesEyebrow",
  "currencyNote",
  "emptyText",
]);

export function placeholders(text: string) {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);
}

export type TextFn = (key: TextKey, vars?: Record<string, string | number>) => string;

export function textFor(texts: SiteTexts): TextFn {
  return (key, vars) => {
    const raw = texts[key] ?? TEXT_DEFAULTS[key];
    return vars ? fillTemplate(raw, vars) : raw;
  };
}

/** Stored value → overrides, ignoring anything unknown (e.g. keys removed from the code). */
export function toSiteTexts(raw: unknown): SiteTexts {
  if (!raw || typeof raw !== "object") return {};
  const out: SiteTexts = {};
  for (const key of TEXT_KEYS) {
    const value = (raw as Record<string, unknown>)[key];
    if (typeof value === "string" && (value || OPTIONAL_KEYS.has(key))) out[key] = value;
  }
  return out;
}

const ERROR_KEYS = TEXT_KEYS.filter((k) => k.startsWith("err"));

/**
 * Validation and API errors arrive as finished sentences in the default wording.
 * Swap in the owner's wording, keeping numbers such as the remaining stock.
 */
export function errorText(texts: SiteTexts, message: string): string {
  for (const key of ERROR_KEYS) {
    const override = texts[key];
    if (!override) continue;
    const pattern = TEXT_DEFAULTS[key].replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\w+)\}/g, "(?<$1>.+)");
    const match = new RegExp(`^${pattern}$`, "u").exec(message);
    if (match) return fillTemplate(override, match.groups ?? {});
  }
  return message;
}
