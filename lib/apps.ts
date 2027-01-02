import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BookOpen,
  BookOpenText,
  Brain,
  Calculator,
  CalendarDays,
  Camera,
  Cast,
  Clapperboard,
  Compass,
  FileHeart,
  Film,
  Heart,
  HeartPulse,
  History,
  Images,
  LayoutGrid,
  Leaf,
  LineChart,
  ListVideo,
  Lock,
  MessageSquareQuote,
  Mic,
  Moon,
  Music,
  NotebookPen,
  PartyPopper,
  Printer,
  ScanBarcode,
  Search,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Wallet,
  Watch,
  Wind,
} from "lucide-react";

export type AppStatus = "live" | "building";

export type LegalSection = { title: string; body: string | string[] };

export type LegalDoc = {
  updated?: string;
  intro?: string;
  sections: LegalSection[];
};

export type DeleteAccountDoc = {
  intro: string;
  steps: string[];
  deleted: string[];
  kept: string[];
  note?: string;
};

export type Feature = { title: string; body: string; icon: LucideIcon };

export type Plan = { name: string; price: string; body: string };

export type AppTheme = {
  /** Primary brand colour, tuned to read on the dark site background. */
  accent: string;
  /** Secondary colour used in gradients. */
  accent2: string;
  /** Soft glow behind hero art. */
  glow: string;
  /** Background behind the app icon tile. */
  iconBg: string;
};

export type AppEntry = {
  slug: string;
  name: string;
  status: AppStatus;
  category: string;
  tagline: string;
  summary: string;
  story: string[];
  platforms: string[];
  theme: AppTheme;
  icon?: string;
  screens?: { src: string; alt: string }[];
  /** Rendered as an HTML mock when there are no store screenshots. */
  concept?: "vedic" | "pulse" | "dhan" | "stream" | "story";
  website?: string;
  appStore?: string;
  playStore?: string;
  highlights: { value: string; label: string }[];
  features: Feature[];
  howItWorks?: { title: string; body: string }[];
  plans?: Plan[];
  stack: string[];
  disclaimer?: string;
  privacy?: LegalDoc;
  terms?: LegalDoc;
  deleteAccount?: DeleteAccountDoc;
  /** Legal pages that live somewhere other than /apps/[slug]/… */
  legalLinks?: { privacy?: string; terms?: string; support?: string };
  support?: { blurb: string; formUrl?: string };
};

export const apps: AppEntry[] = [
  {
    slug: "vedic-ai",
    name: "Vedic AI",
    status: "live",
    category: "Spirituality · Learning",
    tagline: "Ancient wisdom, modern intelligence.",
    summary:
      "Ask the Bhagavad Gita, the Vedas and the Upanishads anything — and get answers backed by the verse they came from. Plus birth charts, daily sadhana, and Sanskrit lessons.",
    story: [
      "Vedic AI started with a simple frustration: most AI answers about scripture sound confident and cite nothing. Vedic AI retrieves from a curated library of more than a thousand sacred texts first, then answers — with the reference you can open and read for yourself.",
      "Around that core sits a daily practice: a birth chart computed with Swiss Ephemeris, panchang and guided sadhana audio, a wisdom card each morning, and a learning academy for Sanskrit and Vedic Mathematics.",
    ],
    platforms: ["iOS", "Android", "Web"],
    theme: {
      accent: "#fb923c",
      accent2: "#fcd34d",
      glow: "rgba(249, 115, 22, 0.38)",
      iconBg: "#ffffff",
    },
    icon: "/apps/vedic-ai/icon.png",
    concept: "vedic",
    website: "https://mysticvedic.com",
    appStore: "https://apps.apple.com/us/app/vedic-ai/id6762522966",
    playStore: "https://play.google.com/store/apps/details?id=com.mobigaurav.vedicai",
    highlights: [
      { value: "1,000+", label: "sacred texts, semantically searchable" },
      { value: "20", label: "chapters of Sanskrit & Vedic Math" },
      { value: "3", label: "platforms from one backend" },
    ],
    features: [
      {
        icon: MessageSquareQuote,
        title: "Answers with the verse attached",
        body: "Natural-language questions answered with retrieval-augmented generation over the Gita, the four Vedas, Upanishads, Puranas, Mahabharata and Ramayana.",
      },
      {
        icon: Compass,
        title: "Janma Kundali",
        body: "Lagna and navamsa charts, Vimshottari dasha and current transits — computed on the server with Swiss Ephemeris and Lahiri ayanamsa.",
      },
      {
        icon: Sun,
        title: "Daily sadhana",
        body: "Guided morning and evening practice, panchang, and a daily wisdom card with a personal interpretation.",
      },
      {
        icon: BookOpenText,
        title: "Sanskrit academy",
        body: "Ten progressive chapters with quizzes, practice and XP — real examples drawn from the scriptures you are reading.",
      },
      {
        icon: Calculator,
        title: "Vedic Mathematics",
        body: "Ten chapters of ancient calculation techniques, made interactive, with leaderboards to keep you going.",
      },
      {
        icon: Mic,
        title: "Siri, widgets and Assistant",
        body: "“Hey Siri, draw my wisdom card.” Home-screen widgets on iOS and Google Assistant App Actions on Android.",
      },
    ],
    howItWorks: [
      { title: "You ask", body: "In plain language, from the app, the web, or Siri." },
      { title: "We retrieve", body: "Vector search finds the passages that actually answer it." },
      { title: "We answer", body: "The model writes from those passages — and shows them." },
      { title: "You verify", body: "Every answer links back to the source verse." },
    ],
    plans: [
      { name: "Guest", price: "Free", body: "Five questions a day, no sign-up." },
      { name: "Free account", price: "Free", body: "A hundred questions a day, bookmarks and history." },
      { name: "Premium", price: "$4.99/mo", body: "Unlimited, or $49.99 a year. Web, iOS and Android." },
    ],
    stack: [
      "React Native",
      "Swift App Intents",
      "React + Vite",
      "FastAPI",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "OpenAI",
      "Pinecone",
      "Swiss Ephemeris",
      "RevenueCat",
      "Stripe",
      "AWS",
      "MCP",
    ],
    legalLinks: {
      privacy: "https://mysticvedic.com/privacy",
      terms: "https://mysticvedic.com/terms",
      support: "https://mysticvedic.com/contact",
    },
    support: {
      blurb: "Account, subscription, or a verse that looks wrong — tell us and we will look at it.",
    },
  },
  {
    slug: "arogya-ai",
    name: "Arogya AI",
    status: "live",
    category: "Health · Wellness",
    tagline: "Your data, explained — with sources you can open.",
    summary:
      "Ask wellness questions and get cited answers. Scan food, cosmetics and supplements before they hit the cart. Connect Apple Health or Health Connect for a daily briefing.",
    story: [
      "Wearables, labels and daily signals pile up. Chatbots answer confidently with nowhere to verify. Arogya AI exists to connect those dots carefully — cited education, a clear line between free and Plus, and health data treated like health data.",
      "Your phone never talks straight to a model. Every request goes through an API that checks intent and safety first, retrieves from a curated library, and only then generates an answer you can check.",
    ],
    platforms: ["iOS", "iPad", "Android"],
    theme: {
      accent: "#6cc4a1",
      accent2: "#b7e4c7",
      glow: "rgba(47, 133, 100, 0.45)",
      iconBg: "#fbfaf5",
    },
    icon: "/apps/arogya-ai/icon.png",
    screens: [
      { src: "/apps/arogya-ai/screen-06.jpg", alt: "Arogya AI Discover tab with daily rituals and featured wellness reads" },
      { src: "/apps/arogya-ai/screen-08.jpg", alt: "Arogya AI Health Guide asking what you would like to know" },
      { src: "/apps/arogya-ai/screen-01.jpg", alt: "Arogya AI onboarding: Ask with citations" },
    ],
    website: "https://web-liart-six-83.vercel.app",
    appStore: "https://apps.apple.com/us/app/arogya-ai/id6793992988",
    playStore: "https://play.google.com/store/apps/details?id=com.mobigaurav.healthai",
    highlights: [
      { value: "Cited", label: "every answer shows its sources" },
      { value: "3", label: "product types: food, cosmetics, supplements" },
      { value: "0", label: "personal data sold — ever" },
    ],
    features: [
      {
        icon: MessageSquareQuote,
        title: "Ask with citations",
        body: "Wellness answers grounded in a curated library — sleep, nutrition, movement, pain and more — with the sources shown in the answer.",
      },
      {
        icon: ScanBarcode,
        title: "Scan what you buy",
        body: "Barcode or pasted ingredients for food, cosmetics and supplements. See a score and the flags before you buy.",
      },
      {
        icon: Activity,
        title: "Daily briefing",
        body: "Connect Apple Health or Health Connect for a cited picture of sleep, movement and rest.",
      },
      {
        icon: Leaf,
        title: "Discover",
        body: "Yoga, exercises, Ayurveda care and meal patterns. Browse freely — no account needed to read.",
      },
      {
        icon: FileHeart,
        title: "Labs & insights (Plus)",
        body: "Upload lab PDFs to see trends, get an insights inbox, and take clinician-ready visit packets to appointments.",
      },
      {
        icon: ShieldCheck,
        title: "Private by design",
        body: "History, habits and logs are scoped to your account. Row-level security in the database. Never a public feed.",
      },
    ],
    howItWorks: [
      { title: "You ask or scan", body: "From the signed-in app on iPhone, iPad or Android." },
      { title: "We gate", body: "Intent and safety checks, then free and Plus limits on the server." },
      { title: "We retrieve", body: "Guidelines and movement content from our own knowledge base." },
      { title: "You see the receipts", body: "An answer or score you can check — not a black box." },
    ],
    plans: [
      { name: "Guest", price: "Free", body: "Browse Discover — yoga, exercises and Ayurveda care." },
      { name: "Free account", price: "Free", body: "One Ask and one Scan every month, plus your daily briefing." },
      { name: "Plus", price: "$9.99", body: "Unlimited Ask and Scan, labs, insights and visit packets." },
    ],
    stack: [
      "Expo",
      "React Native",
      "FastAPI",
      "AWS Lambda",
      "API Gateway",
      "Cognito",
      "Amazon Bedrock",
      "Neon Postgres",
      "pgvector",
      "S3",
      "HealthKit",
      "Health Connect",
    ],
    disclaimer:
      "Arogya AI is informational wellness guidance only. It is not a medical device, does not diagnose or treat any condition, and is not a substitute for a qualified clinician. In an emergency, contact local emergency services.",
    privacy: {
      updated: "December 5, 2026",
      sections: [
        {
          title: "Who we are",
          body: "Arogya AI (“we”, “us”) provides a personal wellness companion: barcode scanning, a Health Guide knowledge base, optional Apple Health sync, and related educational features. Contact us via the support page.",
        },
        {
          title: "Information we collect",
          body: "Account data (email, optional display name, password hash). Guest usage identifiers stored on your device. Product scans and Ask questions you submit. Optional health data you choose to connect (Apple Health metrics). App diagnostics needed to run the service. We do not sell your personal information.",
        },
        {
          title: "How we use information",
          body: "To provide and improve Arogya AI features (scoring products, answering Guide questions with citations, briefings when you connect data), enforce usage limits, secure accounts, and comply with law. AI features process the content you submit to generate informational responses — not medical advice.",
        },
        {
          title: "Sharing",
          body: "We use infrastructure processors (cloud hosting, AI model providers under appropriate agreements) solely to operate the product. We do not sell personal data. We may disclose information if required by law or to protect users from imminent harm.",
        },
        {
          title: "Retention & deletion",
          body: "We keep data while your account is active. You can delete your account in the app (You → Delete account). After a deletion request we deactivate the account immediately and permanently erase personal data within 30 days, except limited records we must keep for security, fraud prevention, or legal obligations (for example anonymized audit events).",
        },
        {
          title: "Your choices",
          body: "You can use core Scan/Ask features with limited guest access, skip Apple Health, ask us to delete any lab files you uploaded in an earlier version, and request account deletion at any time. California residents may have additional rights under the CCPA; contact us to exercise them.",
        },
        {
          title: "Children",
          body: "Arogya AI is not directed to children under 13 (or the minimum age in your jurisdiction). We do not knowingly collect data from children.",
        },
        {
          title: "Changes",
          body: "We may update this policy. Material changes will be noted by updating the date above and, when appropriate, in-app notice. Continued use after the effective date means you accept the updated policy.",
        },
      ],
    },
    terms: {
      updated: "December 5, 2026",
      sections: [
        {
          title: "Agreement",
          body: "By creating an account or using Arogya AI you agree to these Terms and our Privacy Policy. If you do not agree, do not use the app.",
        },
        {
          title: "Not medical advice",
          body: "Arogya AI provides general wellness and educational information. It is not a medical device, does not diagnose or treat any condition, and is not a substitute for advice from a qualified healthcare professional. Always consult your doctor or pharmacist before changing medication, supplements, or treatment. If you have an emergency, contact local emergency services.",
        },
        {
          title: "Accounts & eligibility",
          body: "You must be at least 13 (or the age of digital consent where you live) and able to form a binding contract. You are responsible for your credentials and for activity under your account. Guests may try limited features; signing in unlocks history and higher free limits.",
        },
        {
          title: "Subscriptions",
          body: "Optional paid plans (e.g. Arogya AI Plus) may be offered via the App Store or other billing providers. Purchases, renewals, and cancellations follow the store’s rules. Free tiers include usage limits described in the app.",
        },
        {
          title: "Acceptable use",
          body: "Do not misuse the service, attempt to bypass quotas or security, scrape the knowledge base at scale, upload unlawful content, or use Arogya AI to provide clinical care to others. We may suspend accounts that violate these Terms.",
        },
        {
          title: "Intellectual property",
          body: "Arogya AI, its branding, and software are owned by us or our licensors. Guideline excerpts and third-party product data remain subject to their source licenses and attributions shown in the app.",
        },
        {
          title: "Disclaimers & liability",
          body: "THE SERVICE IS PROVIDED “AS IS” WITHOUT WARRANTIES OF ANY KIND TO THE MAXIMUM EXTENT PERMITTED BY LAW. WE ARE NOT LIABLE FOR INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, OR FOR DECISIONS YOU MAKE BASED ON INFORMATIONAL OUTPUT. OUR TOTAL LIABILITY FOR ANY CLAIM RELATED TO THE SERVICE IS LIMITED TO THE AMOUNT YOU PAID US IN THE 12 MONTHS BEFORE THE CLAIM (OR $50 IF YOU PAID NOTHING).",
        },
        {
          title: "Termination",
          body: "You may delete your account anytime in the app. We may terminate or suspend access for Terms violations or to protect the service. Provisions that by nature should survive (including disclaimers and liability limits) survive termination.",
        },
        {
          title: "Governing law",
          body: "These Terms are governed by the laws of the United States and the State of Delaware, excluding conflict-of-law rules, unless mandatory consumer law in your residence applies. Courts in that venue have exclusive jurisdiction, subject to applicable consumer rights.",
        },
        {
          title: "Contact",
          body: "Questions about these Terms: use the support page for Arogya AI.",
        },
      ],
    },
    deleteAccount: {
      intro:
        "You can delete your Arogya AI account from inside the app. The account is deactivated as soon as you confirm.",
      steps: [
        "Open Arogya AI and sign in.",
        "Open the You tab.",
        "Tap Delete account.",
        "Confirm the deletion.",
      ],
      deleted: [
        "Your account, email and display name.",
        "Ask history, scans, habits, logs and watchlist tied to the account.",
        "Health data synced from Apple Health or Health Connect, and any lab files you uploaded.",
      ],
      kept: [
        "Limited records we must keep for security, fraud prevention or legal obligations, such as anonymized audit events.",
        "An Arogya AI Plus subscription. Cancel it in the App Store or Google Play — deleting the account does not cancel the store subscription.",
      ],
      note: "Personal data is permanently erased within 30 days of the request.",
    },
    support: {
      blurb:
        "App help, account or billing questions, privacy requests. Arogya AI is not for medical emergencies — if you need urgent help, seek care immediately.",
      formUrl:
        "https://docs.google.com/forms/d/1X6rAEyRMox-XIlBxwCdn5O3kx5GVg1rlBcAbBbfgs_g/viewform",
    },
  },
  {
    slug: "memory-book",
    name: "Memory Book+",
    status: "live",
    category: "Photo · Creativity",
    tagline: "Open your photos like an album.",
    summary:
      "A shelf of photo books, a collage studio, and a short film of the pictures you pick. Print a spread. Bring one photo to life when you ask.",
    story: [
      "Camera rolls became feeds. Memory Book+ turns them back into books — covers, page turns, and empty frames you fill yourself.",
      "The phone is the product. Books, collages and films are made on the device. An account is only for the things that genuinely need one: credits, and getting your shelf back after a new install.",
    ],
    platforms: ["iOS", "Android"],
    theme: {
      accent: "#eab08f",
      accent2: "#a7c4a0",
      glow: "rgba(234, 176, 143, 0.32)",
      iconBg: "#f3ede2",
    },
    icon: "/apps/memory-book/icon.png",
    screens: [
      { src: "/apps/memory-book/screen-01.jpg", alt: "Memory Book+ bookshelf with blank, family and trip covers" },
      { src: "/apps/memory-book/screen-03.jpg", alt: "A trip photo book spread open in Memory Book+" },
      { src: "/apps/memory-book/screen-02.jpg", alt: "Autumn photos laid out across a Memory Book+ spread" },
    ],
    website: "https://memory-book-pearl-zeta.vercel.app",
    appStore: "https://apps.apple.com/us/app/memory-book/id6741048860",
    playStore: "https://play.google.com/store/apps/details?id=com.playingview.mobigaurav.memorybook",
    highlights: [
      { value: "On-device", label: "books, collages and films" },
      { value: "No account", label: "needed to make a book" },
      { value: "1 credit", label: "brings a chosen photo to life" },
    ],
    features: [
      {
        icon: BookOpen,
        title: "A book, not a feed",
        body: "Start blank, or from a family, trip, wedding, baby or sticky-note cover. You choose every photo.",
      },
      {
        icon: Images,
        title: "Real page turns",
        body: "Swipe the spread. Pinch a photo to zoom in, or pinch together until the whole picture fits the frame.",
      },
      {
        icon: LayoutGrid,
        title: "Collage studio",
        body: "Grids, stories, scrapbook, social sizes, shapes and freeform. Resize a cell, change the paper, add a sticker.",
      },
      {
        icon: Printer,
        title: "Print at home",
        body: "Print the open spread or the whole book through the printer already connected to your phone.",
      },
      {
        icon: Film,
        title: "Ken Burns films",
        body: "Turn a book into a short reel, rendered on the device with Premium.",
      },
      {
        icon: Clapperboard,
        title: "Bring a photo to life",
        body: "Spend one credit to animate a chosen photo in the cloud. If that service is offline, the phone makes the film and the credit returns.",
      },
    ],
    plans: [
      { name: "Free", price: "Free", body: "Books, collages and printing — no account needed." },
      { name: "Premium", price: "In-app", body: "On-device enhance and Ken Burns films." },
      { name: "Credits", price: "Packs", body: "Bring individual photos to life with cloud video." },
    ],
    stack: [
      "Flutter",
      "Dart",
      "FastAPI",
      "AWS Lambda",
      "API Gateway",
      "Cognito",
      "S3",
      "StoreKit",
      "Play Billing",
    ],
    privacy: {
      sections: [
        {
          title: "What stays on your phone",
          body: "Albums, collages, and the photo library stay on your phone. Memory Book+ does not require an account to make a book, and it does not read your camera roll in the background.",
        },
        {
          title: "When a photo leaves the device",
          body: "A photo leaves the device in three cases: you save or share it, you print it, or you confirm a credit and send that one picture to make a short clip. That clip is not used to train a model. The credit is stored with your account so a reinstall cannot invent a new balance.",
        },
        {
          title: "Your account",
          body: "Sign-in uses Memory Book’s own account system. We store the email you register and the credit ledger. We do not sell either. The steps to delete the account, and what is removed or kept, are on the delete account page.",
        },
      ],
    },
    terms: {
      sections: [
        {
          title: "Your pictures",
          body: "Memory Book+ is a photo book, collage, and film tool. You keep the rights to your pictures. We need a license only to show a picture back to you, print it when you ask, or send one confirmed photo to a video service for a credit.",
        },
        {
          title: "Purchases and printing",
          body: "Premium and credit packs are sold by Apple or Google. Cloud video can fail; when it does, the credit returns and the phone can film the photo instead. The app is not a print-and-mail service. Printing uses the printer you already have.",
        },
      ],
    },
    deleteAccount: {
      intro:
        "Memory Book+ lets you delete the account from the app. The deletion runs when you confirm it. There is no waiting period.",
      steps: [
        "Open Memory Book+ and sign in.",
        "Open You.",
        "Tap Delete account.",
        "Tap Delete to confirm.",
      ],
      deleted: [
        "The Memory Book account and the email stored with it.",
        "Books and reels saved to that account.",
        "Family books you own, and the photos stored for those books.",
        "The AI credit balance on the account.",
      ],
      kept: [
        "Books, collages, and photos that live only on the phone. Delete those in the app, or delete the app, to remove them from the device.",
        "A post you already shared to World. Open that post and delete it before you delete the account. Account deletion does not take a World post down.",
        "A Premium subscription. Cancel it in the App Store or Google Play. Deleting the account does not cancel the store subscription.",
      ],
      note: "You can delete one book on the phone, or one World post, without deleting the account. There is no separate control that erases the cloud shelf and leaves the account in place.",
    },
    support: {
      blurb: "A book that will not open, a print that failed, or a credit that did not return.",
    },
  },
  {
    slug: "pulsemind",
    name: "Mind Pulse+",
    status: "live",
    category: "Mindfulness · Health",
    tagline: "Know your stress. Then breathe it down.",
    summary:
      "A calm, private stress companion for iPhone, Apple Watch and Android. Pulse scans with your camera, a stress score against your own baseline, journaling and guided breathing.",
    story: [
      "Most stress apps compare you to an average person. Mind Pulse+ compares you to you — heart rate, HRV, sleep and resting heart rate against your own recent baseline.",
      "Version 3.0 needs no account at all. Camera frames are processed on the device and never uploaded. Journals, scans and settings stay on your phone.",
    ],
    platforms: ["iOS", "Apple Watch", "Android (soon)"],
    theme: {
      accent: "#ff5c7a",
      accent2: "#5eead4",
      glow: "rgba(255, 77, 109, 0.32)",
      iconBg: "#07090d",
    },
    icon: "/apps/pulsemind/icon.png",
    concept: "pulse",
    appStore: "https://apps.apple.com/us/app/pulsemind/id6748835076",
    highlights: [
      { value: "0", label: "accounts required" },
      { value: "On-device", label: "camera pulse processing" },
      { value: "Your", label: "baseline, not an average" },
    ],
    features: [
      {
        icon: Camera,
        title: "Pulse scans",
        body: "Fingertip and face scans with the camera. Frames are processed on the device — never saved, never uploaded.",
      },
      {
        icon: HeartPulse,
        title: "Personal stress score",
        body: "HRV, resting heart rate, respiratory rate, blood oxygen and sleep compared with your own recent baseline.",
      },
      {
        icon: Wind,
        title: "Guided breathing",
        body: "Breathing exercises with sound, designed to bring the score down in minutes.",
      },
      {
        icon: NotebookPen,
        title: "Mood journal",
        body: "Daily journaling with mood tagging, stored only on your device.",
      },
      {
        icon: Watch,
        title: "Apple Watch",
        body: "Glanceable mood and stress on the wrist, synced with the phone.",
      },
      {
        icon: Lock,
        title: "Nothing leaves the phone",
        body: "No account, no server copy of your health data, local-only reminders.",
      },
    ],
    stack: ["Expo", "React Native", "Expo native modules", "SwiftUI", "watchOS", "HealthKit", "Health Connect", "Zustand"],
    disclaimer:
      "Mind Pulse+ shows wellness estimates. It is not a medical device and does not diagnose or treat any condition.",
    legalLinks: {
      privacy: "/policies/pulsemind/privacy",
      terms: "/policies/pulsemind/terms",
    },
    support: {
      blurb: "Questions about Mind Pulse+, a scan that will not start, or a privacy request.",
    },
  },
  {
    slug: "istreamx",
    name: "iStreamX",
    status: "live",
    category: "Entertainment · Media",
    tagline: "Your playlists. Every screen.",
    summary:
      "A fast, native player for the M3U and Xtream playlists you already have — with favorites, history, and casting to Chromecast and AirPlay.",
    story: [
      "Most IPTV players feel like they were built for set-top boxes. iStreamX is a native SwiftUI app: paste a playlist link or sign in with your provider's Xtream details, and the channels appear as a clean, searchable list grouped by category.",
      "It is a player, not a channel package. Nothing plays until you add a playlist you have the right to watch — and your playlists, history and favorites stay on your phone.",
    ],
    platforms: ["iPhone", "iPad"],
    theme: {
      accent: "#f5b847",
      accent2: "#f54a59",
      glow: "rgba(245, 184, 71, 0.34)",
      iconBg: "#050505",
    },
    icon: "/apps/istreamx/icon.png",
    screens: [
      { src: "/apps/istreamx/screen-01.jpg", alt: "iStreamX Watch tab with an M3U playlist loaded and channels grouped by category" },
      { src: "/apps/istreamx/screen-02.jpg", alt: "iStreamX Favorites tab with saved channels" },
      { src: "/apps/istreamx/screen-03.jpg", alt: "iStreamX More tab with support and legal pages" },
      { src: "/apps/istreamx/screen-04.jpg", alt: "iStreamX Xtream sign-in with server, username, and password fields" },
    ],
    appStore: "https://apps.apple.com/us/app/istreamx/id6737782720",
    highlights: [
      { value: "M3U + Xtream", label: "playlists, parsed on the device" },
      { value: "2", label: "casting systems: Chromecast and AirPlay" },
      { value: "Free", label: "favorites, history, and casting included" },
    ],
    features: [
      {
        icon: ListVideo,
        title: "Any M3U or Xtream playlist",
        body: "Paste a link or sign in with your provider's server, username and password. Real-world playlists — including streams that need a custom user agent or referrer — just work.",
      },
      {
        icon: Search,
        title: "Find a channel fast",
        body: "Channels grouped by category with instant search, so a playlist with thousands of entries stays easy to browse.",
      },
      {
        icon: Cast,
        title: "Chromecast and AirPlay",
        body: "Send a channel or a video from this iPhone to the TV. Switch from the phone while you watch on the big screen.",
      },
      {
        icon: ListVideo,
        title: "Videos from this iPhone",
        body: "Choose a video from Photos or Files, play it in the app, and Cast or AirPlay it when you want the TV.",
      },
      {
        icon: Heart,
        title: "Favorites",
        body: "Keep the channels you watch most in their own tab, one tap away.",
      },
      {
        icon: History,
        title: "Playlist history",
        body: "Every playlist you load is remembered, with provider passwords masked on screen. Label, reuse or delete them.",
      },
      {
        icon: Lock,
        title: "Private by default",
        body: "No account. Playlists, history and favorites stay on your device and are never uploaded.",
      },
    ],
    stack: ["Swift", "SwiftUI", "AVKit", "Google Cast SDK", "AirPlay", "AdMob"],
    disclaimer:
      "iStreamX does not sell, bundle or host any channels. You are responsible for having the right to play every stream you add.",
    privacy: {
      updated: "December 30, 2026",
      intro:
        "iStreamX (“we”, “the app”) is a player for playlists you add yourself. This policy explains what the app stores and what third parties may receive. There is no account to create.",
      sections: [
        {
          title: "Information you add",
          body: "Playlist addresses, Xtream server details, history, favorites, the last channel you played, and videos you choose from this iPhone are stored on this device. A playlist address can include a provider username and password. History masks that password on screen. We do not upload your playlists, channel list, or local videos to our servers.",
        },
        {
          title: "Advertising",
          body: "iStreamX shows ads through Google AdMob. Google may collect a device identifier, approximate location, and how you interact with an ad so it can show and measure ads. Google’s privacy policy is at https://policies.google.com/privacy.",
        },
        {
          title: "Casting and the local network",
          body: "Chromecast and AirPlay look for devices on your local network. That discovery stays between this phone and the device you pick. Playlist playback goes to the address in your playlist. A video from this iPhone is played here, sent with AirPlay, or shared with a Chromecast over your local Wi-Fi only.",
        },
        {
          title: "How we use this",
          body: "We use the on-device data to play what you saved and remember favorites. We do not sell personal information.",
        },
        {
          title: "Children",
          body: "iStreamX is for people 13 and older. We do not knowingly collect personal information from children under 13. Playlists can contain any kind of video, and you decide what is played.",
        },
        {
          title: "Your choices",
          body: "Delete a playlist from History. Delete a local video from Watch. Uninstalling the app removes the playlists, favorites, and local videos stored on the device.",
        },
        {
          title: "Contact",
          body: "Questions about this policy can be sent through the iStreamX support page on this site.",
        },
      ],
    },
    terms: {
      updated: "December 30, 2026",
      intro: "By downloading or using iStreamX you agree to these terms. If you do not agree, do not use the app.",
      sections: [
        {
          title: "What the app is",
          body: "iStreamX plays M3U and Xtream playlists that you supply, and videos you choose from this iPhone. It is a player. It is not a television service, and it does not include a catalog of live channels. You are responsible for having the right to play every stream or video you add.",
        },
        { title: "Eligibility", body: "You must be at least 13 years old and allowed to use the app where you live." },
        {
          title: "Price",
          body: "iStreamX is free to download and use. Favorites, history, and casting are included.",
        },
        { title: "Advertising", body: "The app shows a banner ad under the tabs." },
        {
          title: "Acceptable use",
          body: "Do not use the app to break the law or to interfere with someone else’s service. Do not reverse engineer the app except where the law allows it.",
        },
        {
          title: "Streams",
          body: "Channels, titles, and logos come from the playlist you add. They can stop, change, or be blocked by region. We do not operate those streams and we are not responsible for what they contain or whether they play.",
        },
        {
          title: "The app is provided as is",
          body: "To the extent the law allows, we are not liable for lost streams or damage from using the app.",
        },
        {
          title: "Changes",
          body: "We may update these terms. The date at the top of this page changes when we do. Continuing to use the app after an update means you accept the new terms.",
        },
        { title: "Contact", body: "Questions about these terms can be sent through the iStreamX support page on this site." },
      ],
    },
    support: {
      blurb: "A playlist that will not load, a cast that will not connect, or a question about privacy.",
    },
  },
  {
    slug: "dare-truth",
    name: "Truth & Dare +",
    status: "live",
    category: "Games · Party",
    tagline: "The party game, done properly.",
    summary:
      "Truth or dare for friends and couples — a home hub, clean, fun or optional 18+ spicy filters, player rotation, a daily prompt, and a Couples mode unlocked once, for life.",
    story: [
      "Party games live or die on their prompts. Truth & Dare + ships a curated library that updates without an app release, never repeats a prompt within a round, and lets the group pick the heat: clean, fun or spicy.",
      "There is no sign-up and no personal data. Open it, add players, and pass the phone. Spicy prompts stay hidden until someone confirms they are 18 or older.",
    ],
    platforms: ["iPhone", "iPad"],
    theme: {
      accent: "#a78bfa",
      accent2: "#fb7185",
      glow: "rgba(168, 85, 247, 0.34)",
      iconBg: "#e9466f",
    },
    icon: "/apps/dare-truth/icon.png",
    screens: [
      { src: "/apps/dare-truth/screen-01.jpg", alt: "Truth & Dare + party mode showing a dare prompt with clean, fun and spicy filters" },
      { src: "/apps/dare-truth/screen-02.jpg", alt: "A truth prompt in party mode" },
      { src: "/apps/dare-truth/screen-03.jpg", alt: "The daily party prompt" },
    ],
    appStore: "https://apps.apple.com/us/app/dare-truth/id6757223608",
    highlights: [
      { value: "3", label: "heat levels: clean, fun, spicy" },
      { value: "0", label: "accounts or personal data" },
      { value: "Lifetime", label: "Premium — no subscription" },
    ],
    features: [
      {
        icon: PartyPopper,
        title: "Party mode",
        body: "Truths and dares for a group, with player rotation so everyone gets a turn.",
      },
      {
        icon: SlidersHorizontal,
        title: "Pick the heat",
        body: "Clean or fun for the room. Spicy stays optional and unlocks only after an 18+ confirmation.",
      },
      {
        icon: Shuffle,
        title: "No repeats",
        body: "Prompts are shuffled and drawn without repetition, so the same dare never comes up twice in a round.",
      },
      {
        icon: CalendarDays,
        title: "Daily prompt",
        body: "One shared prompt a day, with a countdown to the next.",
      },
      {
        icon: Heart,
        title: "Couples mode",
        body: "Exclusive prompts for two, streaks and a daily couples prompt — unlocked with Premium.",
      },
      {
        icon: Lock,
        title: "Nothing to sign up for",
        body: "Favorites, onboarding choices, player names and the Spicy unlock stay on your device. Analytics are anonymous.",
      },
    ],
    plans: [
      { name: "Free", price: "Free", body: "Party mode, filters, favorites and the daily prompt, with ads." },
      { name: "Premium", price: "One-time", body: "Couples mode and no ads, for life. Restore any time." },
    ],
    stack: ["Flutter", "Riverpod", "Firebase Remote Config", "Firebase Analytics", "Crashlytics", "AdMob", "In-app purchase", "S3 + CDN"],
    privacy: {
      updated: "December 2026",
      intro:
        "Thank you for using Truth & Dare + (“we”, “our”, or “the App”). This Privacy Policy explains how we collect, use, and protect information when you use the app. By using the App, you agree to the collection and use of information in accordance with this policy.",
      sections: [
        {
          title: "Information you provide",
          body: [
            "The app does not require account creation.",
            "We do not collect names, email addresses, phone numbers, or passwords.",
            "Favorites, player names, onboarding choices, the Spicy unlock preference, and other preferences are stored locally on your device.",
          ],
        },
        {
          title: "Analytics",
          body: "We use analytics tools such as Firebase Analytics to collect app usage events (screen views, button taps), feature usage (Home, Party mode, Couples mode, daily prompts, onboarding and Spicy unlock) and anonymous device identifiers. This data is aggregated and anonymized and cannot be used to identify you personally.",
        },
        {
          title: "Crash reports",
          body: "We collect crash and performance diagnostics, such as through Firebase Crashlytics, including crash logs, device type and OS version, and the app version at the time of the crash. This helps us improve stability and performance.",
        },
        {
          title: "Advertising",
          body: "The free version displays ads using third-party ad services such as Google AdMob. These services may collect device identifiers, approximate (city-level) location and ad interaction data to show relevant ads and measure their performance. Google’s privacy policy is at https://policies.google.com/privacy.",
        },
        {
          title: "In-app purchases",
          body: "Premium is a one-time purchase processed by the Apple App Store or Google Play. We do not collect or store payment information.",
        },
        {
          title: "Remote content",
          body: "The app downloads prompt content from a secure remote server to provide updated prompts. No personal data is sent with these requests, and content is cached locally on your device.",
        },
        {
          title: "How we use information",
          body: "We use collected information to improve features and the experience, fix crashes and bugs, measure feature usage, and display advertisements in the free version. We do not sell or share personal data with third parties.",
        },
        {
          title: "Children’s privacy",
          body: "Truth & Dare + is intended for users 13 years of age and older. Spicy prompts are optional suggestive text and stay hidden until a user confirms they are 18 years of age or older. That confirmation is stored locally on the device. We do not knowingly collect personal information from children under 13. If you believe a child has provided personal data, please contact us through the support page.",
        },
        {
          title: "Data security",
          body: "We use reasonable security measures to protect your information. However, no method of transmission or storage is completely secure.",
        },
        {
          title: "Your choices",
          body: "Remove ads by purchasing Premium. Clear all stored data by uninstalling the app. Stop data collection by discontinuing use of the app.",
        },
        {
          title: "Changes to this policy",
          body: "We may update this Privacy Policy from time to time. Any changes will be posted on this page.",
        },
        { title: "Contact", body: "Questions about this policy can be sent through the Truth & Dare + support page on this site." },
      ],
    },
    terms: {
      updated: "December 2026",
      intro:
        "By downloading or using Truth & Dare +, you agree to be bound by these Terms of Use. If you do not agree, please do not use the app.",
      sections: [
        {
          title: "Description of service",
          body: [
            "Party mode truth and dare prompts.",
            "Couples mode prompts (a Premium feature).",
            "Daily rotating prompts.",
            "Favorites and locally stored preferences.",
            "Optional Spicy text prompts behind an age confirmation.",
            "All content is provided for entertainment purposes only.",
          ],
        },
        {
          title: "Eligibility",
          body: "You must be at least 13 years old and legally permitted to use the app in your country. Spicy prompts are intended for users 18 years of age and older. They remain hidden until you confirm your age. You can hide Spicy again in Settings.",
        },
        {
          title: "Premium purchase",
          body: "Premium is a one-time, non-consumable purchase that unlocks Couples mode and removes ads. Purchases are handled by Apple or Google. All sales are final unless required by law. You may restore purchases using the “Restore Purchase” option.",
        },
        {
          title: "Acceptable use",
          body: "You agree not to use the app for illegal purposes, attempt to reverse engineer or tamper with the app, or exploit ads, purchases, or remote content services.",
        },
        {
          title: "Content disclaimer",
          body: "Prompts may be playful, bold, or suggestive. Spicy prompts are optional text and require an 18+ confirmation. Users are responsible for how they interpret and act on prompts, and we are not responsible for actions taken based on app content. Use common sense and respect personal boundaries.",
        },
        {
          title: "Intellectual property",
          body: "All app content, design, and code are owned by us unless otherwise stated. You may not copy, modify, or redistribute the app or its content.",
        },
        {
          title: "Limitation of liability",
          body: "To the fullest extent permitted by law, the app is provided “as is” and we are not liable for damages resulting from its use.",
        },
        { title: "Termination", body: "We reserve the right to suspend or discontinue the app at any time without notice." },
        {
          title: "Changes to terms",
          body: "We may update these Terms periodically. Continued use of the app constitutes acceptance of the updated terms.",
        },
        { title: "Governing law", body: "These Terms are governed by the laws applicable in your jurisdiction." },
        { title: "Contact", body: "Questions about these terms can be sent through the Truth & Dare + support page on this site." },
      ],
    },
    support: {
      blurb: "A purchase to restore, a prompt that missed the mark, a Spicy unlock question, or an idea for the next pack.",
    },
  },
  {
    slug: "dhan-ai",
    name: "Dhan AI",
    status: "building",
    category: "Personal finance",
    tagline: "Are you on track for the life you said you wanted?",
    summary:
      "A daily money companion that watches how you earn, spend, save and aim — then tells you, with citations, whether you are drifting. Not a broker. Never holds your money.",
    story: [
      "Brokers sell access to markets. Dhan AI sells judgment about a life: staying on a five-year plan and a retirement plan while EMIs, UPI and headlines try to knock you off it.",
      "It is built the way Arogya AI was — cited answers, clear limits, privacy first — for the US and India from day one.",
    ],
    platforms: ["iOS", "Android"],
    theme: {
      accent: "#a33b24",
      accent2: "#c4a574",
      glow: "rgba(163, 59, 36, 0.32)",
      iconBg: "#f3ede3",
    },
    icon: "/apps/dhan-ai/icon.png",
    screens: [
      { src: "/apps/dhan-ai/screen-01.jpg", alt: "Dhan Today with the monthly move and cash buffer" },
      { src: "/apps/dhan-ai/screen-02.jpg", alt: "Dhan Picture with cash, debts, and household totals" },
      { src: "/apps/dhan-ai/screen-03.jpg", alt: "Dhan Connect, a read-only bank connection" },
    ],
    highlights: [
      { value: "US + India", label: "from the first release" },
      { value: "0", label: "trades placed, ever" },
      { value: "Cited", label: "education, not tips" },
    ],
    features: [
      {
        icon: Target,
        title: "On track, at a glance",
        body: "The home screen is your progress against your own goals — not a portfolio P&L.",
      },
      {
        icon: Wallet,
        title: "Can I afford this?",
        body: "Ask before you buy. See what it does to the plan, in plain numbers.",
      },
      {
        icon: Brain,
        title: "Ask, with citations",
        body: "Money questions answered from a curated knowledge base — frameworks, never a ticker to tap.",
      },
      {
        icon: LineChart,
        title: "Markets as climate",
        body: "Context for patience, not a trigger to trade.",
      },
    ],
    stack: ["Expo", "React Native", "FastAPI", "AWS Lambda", "Cognito", "Neon Postgres", "Plaid"],
    disclaimer: "Informational and educational only. Not investment advice. Not a broker-dealer. Not a bank. Not a tax preparer.",
    privacy: {
      updated: "December 29, 2026",
      intro:
        "Dhan AI is an educational financial assistant. It does not hold money, place trades, or sell financial data. This page is the privacy policy for Dhan AI.",
      sections: [
        {
          title: "What we collect, and why",
          body: [
            "Country of residence. Later actions follow the rules of where you live. This is a country you choose, not a location trace. Dhan does not read the phone’s GPS.",
            "Currency. All of your amounts are kept in one currency, taken from the country you chose.",
            "Income, essential costs, and other expenses. These set the monthly surplus and the cash buffer.",
            "Freedom amount. This is the monthly life you want once work is optional.",
            "Bank balances. These show how many months of essentials you already have.",
            "Debts and rates. Payments set the surplus. The rate decides whether extra money goes to that debt.",
            "Investments. These count toward the freedom target.",
            "People you add. Stored because you entered them. They do not get an account, email, or notification. A child is a role and an age band, not a birth date, address, or government identifier.",
            "Age, only for early retirement. Used only to sketch an earlier retirement date. It is not stored as a birthday.",
            "Email, when you sign in. Apple or Google may be used instead. Production sign-in is Amazon Cognito. Dhan does not store the password.",
            "Bank connection. Read-only balances and transactions. In supported countries this is Plaid. In India, paste or Android SMS until Account Aggregator is connected. Dhan does not keep a raw SMS after it has parsed the amount, direction, and merchant.",
          ],
        },
        {
          title: "What we do not collect",
          body: "We do not collect continuous location, device contacts, government identifiers, or payment card numbers.",
        },
        {
          title: "Where it lives",
          body: "The picture is stored in Neon Postgres in us-east-1, encrypted in transit and at rest, with one account unable to read another. Identity is Amazon Cognito. The app is built with Expo. Legal pages for Dhan live on this site.",
        },
        {
          title: "Who processes it",
          body: "Amazon Web Services runs sign-in and the API. Neon stores the encrypted picture. Plaid provides a read-only bank connection where Plaid is the rail. A vendor receives only what its purpose needs. The identity vendor receives the sign-in identifier, not the money picture.",
        },
        {
          title: "Your controls",
          body: "You can export the picture and the current plan, disconnect a bank, delete a typed account or debt, and delete the picture or the account. After delete, Dhan does not show that picture again. Backup copies are removed within 30 days. The steps are on the delete account page.",
        },
        {
          title: "What we do not do",
          body: "We do not sell financial data, use it to train a public model, or build an advertising profile from it. Support staff do not have a default view of a customer picture.",
        },
      ],
    },
    terms: {
      updated: "December 29, 2026",
      intro: "By using Dhan AI you agree to these terms and the privacy policy. If you do not agree, do not use the app.",
      sections: [
        {
          title: "What Dhan is",
          body: "Dhan provides educational information about personal finance from facts you share or from a read-only connection you approve. It is not a bank, broker, custodian, investment adviser, or tax preparer. It does not hold your money or place trades.",
        },
        {
          title: "The plan",
          body: "A plan is guidance from your numbers and labeled assumptions. It is not a promise of a return or a freedom date, and it is not a substitute for a licensed adviser in your country.",
        },
        {
          title: "Tax papers",
          body: "The tax organizer lists figures Dhan already has. It is not a tax return and not tax advice.",
        },
        {
          title: "Country",
          body: "You choose the country of residence. Dhan uses that choice for currency, education, headlines, and the bank connection. It does not follow the phone’s GPS.",
        },
        {
          title: "Your data",
          body: "You can export or delete the picture, disconnect a bank, and delete the account. Deleting removes the picture from Dhan, with backups cleared within 30 days.",
        },
        {
          title: "Plus",
          body: "Plus, when a charge is offered, is a subscription for early-retirement sketches on the same numbers. Launch access includes those sketches. A later charge goes through the platform payment sheet. Dhan does not store a card number.",
        },
        {
          title: "Contact",
          body: "Questions about these terms can be sent through the Dhan AI support page on this site.",
        },
      ],
    },
    deleteAccount: {
      intro: "You can delete the Dhan picture and the account from the app. Deletion runs when you confirm it.",
      steps: [
        "Open Dhan AI and sign in.",
        "Open You, then Export or delete.",
        "Confirm delete.",
      ],
      deleted: [
        "The household picture, balances, debts, investments, and activity.",
        "The current plan and saved snapshots.",
        "The bank connection token stored for that account.",
      ],
      kept: [
        "Nothing from the picture after backups are cleared, within 30 days.",
        "A store subscription, if Plus is later purchased, until you cancel it in the App Store or Google Play.",
      ],
      note: "Deleting the Dhan account does not cancel a store subscription.",
    },
    support: {
      blurb: "A plan figure that looks wrong, a bank connection that will not finish, or a privacy request. Dhan is not a broker and cannot place a trade.",
    },
  },
  {
    slug: "story-world",
    icon: "/apps/story-world/icon.png",
    name: "Story World",
    status: "building",
    category: "Kids · Bedtime",
    tagline: "Bedtime, made gentle.",
    summary:
      "Illustrated stories and lullabies for winding down — and, for parents, short personalized stories created safely with AI. A relaunch of the original Story World app.",
    story: [
      "Story World began years ago as a library of children's stories and lullabies. The relaunch rebuilds it from the ground up for today's phones: a calm, low-glare reader, a lullaby player with a sleep timer, and the first story one or two taps from launch.",
      "New in the relaunch is Create a Story. A parent picks an age band, a theme and a length, and gets a short story written for that evening — generated on the server, screened before it is shown, and saved privately.",
    ],
    platforms: ["iOS", "Android", "Web"],
    theme: {
      accent: "#a5b4fc",
      accent2: "#fcd34d",
      glow: "rgba(129, 140, 248, 0.32)",
      iconBg: "#111433",
    },
    concept: "story",
    highlights: [
      { value: "100 + 100", label: "approved stories and lullabies at launch" },
      { value: "1–2 taps", label: "from launch to the first story" },
      { value: "0", label: "child identifiers collected" },
    ],
    features: [
      {
        icon: BookOpen,
        title: "Illustrated library",
        body: "Curated stories across animals and fables, friendship and kindness, learning and folklore — every title reviewed and rights-cleared.",
      },
      {
        icon: Music,
        title: "Lullabies with a sleep timer",
        body: "Gentle tracks with lock-screen controls and a timer that lets the music fade as they drift off.",
      },
      {
        icon: Sparkles,
        title: "Create a Story",
        body: "Choose an age band, a theme and a length. The story is generated on the server, checked by moderation before you see it, and saved privately.",
      },
      {
        icon: Moon,
        title: "Designed for the dark",
        body: "A low-glare interface, large readable text, screen-reader support and one-handed navigation for bedtime.",
      },
      {
        icon: ShieldCheck,
        title: "Safe by design",
        body: "A parent account is needed only to create, sync or purchase. No child profiles, and only the story choices ever reach the model.",
      },
    ],
    stack: ["Ionic 9", "Angular 22", "Capacitor 9", "Node.js", "Amazon Cognito", "OpenAI", "Amazon Bedrock", "S3 + CDN"],
    privacy: {
      intro: "This policy describes the public StoryWorld guest library for iOS and Android. StoryWorld is provided by Gaurav Kumar.",
      sections: [
        {
          title: "Using the library",
          body: "You can browse, read and listen without creating an account. The app does not ask for a child's name, birthday or profile. Account sign-in and AI story creation are not available in this release.",
        },
        {
          title: "Information stored on your device",
          body: "StoryWorld stores reading preferences and whether you completed the welcome guide on your device. The app does not sync these settings to another device. You can remove the app's stored data through your device settings.",
        },
        {
          title: "Delivering stories and audio",
          body: "The online library is delivered using Amazon Web Services. When you request a catalog entry, story or recording, the delivery service processes the request and connection information, including your IP address, to respond.",
        },
        {
          title: "Contacting support",
          body: "If you use the separate support form, the information you choose to send is used to respond to your request. Please have a parent or guardian contact us and avoid including information that identifies a child. Use StoryWorld's support page for privacy questions or requests about information you sent us.",
        },
      ],
    },
    terms: {
      intro: "These terms cover the StoryWorld guest library provided by Gaurav Kumar.",
      sections: [
        {
          title: "Using StoryWorld",
          body: "The stories and recordings are available for personal reading and listening. They may include material owned by their respective creators or rights holders. Please obtain any necessary permission before redistributing or reusing that material.",
        },
        {
          title: "Library availability",
          body: "The online library requires an internet connection. Titles may change as the library is updated. The app includes a starter library that can be used offline.",
        },
        {
          title: "Questions and feedback",
          body: "Use the StoryWorld support page to report a playback issue, suggest a correction or ask about these terms.",
        },
      ],
    },
    support: {
      blurb: "Need help with StoryWorld? Include your device, app version and the story or lullaby title if relevant. Please do not include personal information about a child.",
    },
  },
];

export const earlierWork = [
  {
    name: "AI Stock Predictor",
    body: "Stock trend prediction with LSTM models trained on SageMaker, served to a React Native app.",
    stack: ["Python", "SageMaker", "React Native"],
    href: "https://github.com/mobigaurav/ai-stock-predictor",
  },
  {
    name: "MyFood",
    body: "A marketplace for home cooks, built on AWS with a React Native client.",
    stack: ["React Native", "AWS", "DynamoDB"],
    href: "https://github.com/mobigaurav/myfood-app",
  },
];

export const liveApps = apps.filter((a) => a.status === "live");
export const buildingApps = apps.filter((a) => a.status === "building");

export function getApp(slug: string): AppEntry | undefined {
  return apps.find((a) => a.slug === slug);
}

export type AppLink = { label: string; href: string; external: boolean };

export function appLegalLinks(app: AppEntry): AppLink[] {
  const links: AppLink[] = [];
  const add = (label: string, own: boolean, path: string, override?: string) => {
    const href = override ?? (own ? `/apps/${app.slug}/${path}` : undefined);
    if (href) links.push({ label, href, external: href.startsWith("http") });
  };
  add("Privacy", Boolean(app.privacy), "privacy", app.legalLinks?.privacy);
  add("Terms", Boolean(app.terms), "terms", app.legalLinks?.terms);
  add("Support", Boolean(app.support) && !app.legalLinks?.support, "support", app.legalLinks?.support);
  add("Delete account", Boolean(app.deleteAccount), "delete-account");
  return links;
}
