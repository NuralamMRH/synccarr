import { Language } from "./types";

export const en = {
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.share": "Share",
  "common.add": "Add",
  "common.done": "Done",
  "common.close": "Close",
  "common.today": "Today",
  "common.yesterday": "Yesterday",
  "common.allTime": "All time",
  "common.entries": "Entries",
  "common.entriesCount": "{count} entries",
  "common.entryCountOne": "1 entry",
  "common.income": "Income",
  "common.expense": "Expense",
  "common.actualIncome": "Actual income",
  "common.totalIncome": "Total income",
  "common.totalExpenses": "Total expenses",
  "common.optional": "Optional",
  "common.unknown": "Unknown",
  "common.notSet": "Not set",
  "common.continue": "Continue",
  "common.language": "Language",
  "common.english": "English",
  "common.bangla": "বাংলা",
  "common.appName": "SyncCarr",
  "common.unknownUser": "Unknown",
  "common.loading": "Loading...",

  "language.title": "Choose your language",
  "language.subtitle": "You can change this later from Profile.",
  "language.englishDescription": "Use the app in English",
  "language.banglaDescription": "বাংলায় অ্যাপটি ব্যবহার করুন",

  "auth.signIn": "Sign in",
  "auth.signUp": "Sign up",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.enterEmail": "Enter email",
  "auth.enterPassword": "Enter password",
  "auth.noAccount": "Don't have an account?",
  "auth.haveAccount": "Already have an account?",
  "auth.forgotPassword": "Forgot password?",
  "auth.resetPassword": "Reset password",
  "auth.signOut": "Sign out",
  "auth.deleteAccount": "Delete account",
  "auth.deleteAccountTitle": "Delete account",
  "auth.deleteAccountMessage":
    "Are you sure you want to delete your account? This action is irreversible.",
  "auth.deleteAccountConfirm": "Delete",
  "auth.joined": "Joined {date}",
  "auth.verificationLabel":
    "Enter the verification code we sent to {email}",
  "auth.verificationPlaceholder": "Enter your verification code",
  "auth.verify": "Verify",
  "auth.newPassword": "Enter your new password",

  "home.title": "My Cars",
  "home.addCar": "Add car",
  "home.createFirstCar": "Add your first car",
  "home.emptyTitle": "No cars yet",
  "home.emptySubtitle":
    "Create a car to start tracking income and expenses.",
  "home.deleteCar": "Delete car",

  "car.new.title": "New car",
  "car.new.heroTitle": "Better together",
  "car.new.heroSubtitle":
    "Create a shared car and track income and expenses in real time with family, friends or your driver.",
  "car.new.create": "Create new car",
  "car.new.orJoin": "or join existing",
  "car.new.enterCode": "Enter a car code",
  "car.new.join": "Join car",
  "car.new.scan": "Scan QR code",
  "car.new.invalidCode": "Enter a valid car code",

  "car.create.title": "Create car",
  "car.create.name": "Car name",
  "car.create.namePlaceholder": "My car",
  "car.create.description": "Description",
  "car.create.descriptionPlaceholder": "Description (optional)",
  "car.create.button": "Create car",

  "car.detail.addEntry": "Add entry",
  "car.detail.edit": "Edit car",
  "car.detail.share": "Share car",
  "car.detail.noEntries": "No entries yet",
  "car.detail.addFirstEntry": "Add the first entry to this car",
  "car.detail.monthFilter": "Month",
  "car.detail.allMonths": "All time",
  "car.detail.by": "by {name}",
  "car.detail.entriesCount": "{count} entries",
  "car.detail.deleteCarTitle": "Delete car?",
  "car.detail.deleteCarMessage":
    "This will remove the car from your device. Shared copies on other devices are not affected.",

  "entry.new.title": "Add entry",
  "entry.edit.title": "Edit entry",
  "entry.category": "Category",
  "entry.amount": "Amount",
  "entry.amountPlaceholder": "0",
  "entry.date": "Date",
  "entry.datePlaceholder": "YYYY-MM-DD",
  "entry.note": "Note",
  "entry.notePlaceholder": "Add a note...",
  "entry.save": "Save entry",
  "entry.delete": "Delete entry",
  "entry.invalidAmount": "Enter a valid amount",
  "entry.invalidDate": "Use YYYY-MM-DD",
  "entry.createdBy": "Created by",
  "entry.createdAt": "Created at",

  "category.maintenance": "Maintenance",
  "category.fuel": "Fuel",
  "category.driverIncome": "Driver income",
  "category.incomeWithoutMaintenance": "Income without maintenance",
  "category.offline": "Offline",

  "share.title": "Share car",
  "share.subtitle":
    "Share this car with family, friends or your driver.",
  "share.scanTitle": "Scan QR code",
  "share.or": "or",
  "share.button": "Share car code",
  "share.message":
    "Join my car on SyncCarr!\n\nPaste this code in the app to start tracking together:\n\n{code}",
  "share.disclaimer":
    "Only share your car with people you trust. Anyone with the code can join and edit it.",

  "scan.permission": "We need your permission to show the camera",
  "scan.grant": "Grant permission",
  "scan.instruction": "Point the camera at a valid SyncCarr QR code",
  "scan.detected": "QR code detected!",
  "scan.join": "Join this car",

  "profile.title": "Profile",
  "profile.shareApp": "Share app",
  "profile.rateApp": "Rate app",
  "profile.channel": "Channel",
  "profile.lastUpdate": "Last update",
  "profile.updateId": "Update ID",
  "profile.newUpdate": "A new update is available!",
  "profile.downloadUpdate": "Download and install update",
  "profile.noUpdates": "No bug fixes available",
  "profile.version": "Version",
  "profile.shareMessage": "Check out SyncCarr!",
  "profile.language": "Language",

  "offline.title": "🔌 You are offline",
  "offline.message":
    "You can keep using the app! Your changes will be saved locally and synced when you are back online.",

  "emojiPicker.title": "Choose an emoji",
  "colorPicker.title": "Choose a color",

  "misc.sampleCarName": "Sample Car",
} as const;

export type TranslationKey = keyof typeof en;

export const bn: Record<TranslationKey, string> = {
  "common.save": "সংরক্ষণ",
  "common.cancel": "বাতিল",
  "common.delete": "মুছুন",
  "common.edit": "সম্পাদনা",
  "common.share": "শেয়ার",
  "common.add": "যোগ করুন",
  "common.done": "সম্পন্ন",
  "common.close": "বন্ধ",
  "common.today": "আজ",
  "common.yesterday": "গতকাল",
  "common.allTime": "সব সময়",
  "common.entries": "এন্ট্রি",
  "common.entriesCount": "{count}টি এন্ট্রি",
  "common.entryCountOne": "১টি এন্ট্রি",
  "common.income": "আয়",
  "common.expense": "খরচ",
  "common.actualIncome": "প্রকৃত আয়",
  "common.totalIncome": "মোট আয়",
  "common.totalExpenses": "মোট খরচ",
  "common.optional": "ঐচ্ছিক",
  "common.unknown": "অজানা",
  "common.notSet": "সেট করা হয়নি",
  "common.continue": "চালিয়ে যান",
  "common.language": "ভাষা",
  "common.english": "English",
  "common.bangla": "বাংলা",
  "common.appName": "SyncCarr",
  "common.unknownUser": "অজানা",
  "common.loading": "লোড হচ্ছে...",

  "language.title": "আপনার ভাষা নির্বাচন করুন",
  "language.subtitle": "পরে প্রোফাইল থেকে পরিবর্তন করতে পারবেন।",
  "language.englishDescription": "ইংরেজিতে অ্যাপটি ব্যবহার করুন",
  "language.banglaDescription": "বাংলায় অ্যাপটি ব্যবহার করুন",

  "auth.signIn": "সাইন ইন",
  "auth.signUp": "সাইন আপ",
  "auth.email": "ইমেইল",
  "auth.password": "পাসওয়ার্ড",
  "auth.enterEmail": "ইমেইল লিখুন",
  "auth.enterPassword": "পাসওয়ার্ড লিখুন",
  "auth.noAccount": "অ্যাকাউন্ট নেই?",
  "auth.haveAccount": "অ্যাকাউন্ট আছে?",
  "auth.forgotPassword": "পাসওয়ার্ড ভুলে গেছেন?",
  "auth.resetPassword": "পাসওয়ার্ড রিসেট",
  "auth.signOut": "সাইন আউট",
  "auth.deleteAccount": "অ্যাকাউন্ট মুছুন",
  "auth.deleteAccountTitle": "অ্যাকাউন্ট মুছুন",
  "auth.deleteAccountMessage":
    "আপনি কি নিশ্চিত আপনার অ্যাকাউন্ট মুছতে চান? এটি ফিরিয়ে আনা যাবে না।",
  "auth.deleteAccountConfirm": "মুছুন",
  "auth.joined": "যোগদান {date}",
  "auth.verificationLabel":
    "{email}-এ পাঠানো ভেরিফিকেশন কোড লিখুন",
  "auth.verificationPlaceholder": "ভেরিফিকেশন কোড লিখুন",
  "auth.verify": "যাচাই করুন",
  "auth.newPassword": "নতুন পাসওয়ার্ড লিখুন",

  "home.title": "আমার গাড়ি",
  "home.addCar": "গাড়ি যোগ করুন",
  "home.createFirstCar": "আপনার প্রথম গাড়ি যোগ করুন",
  "home.emptyTitle": "এখনো কোনো গাড়ি নেই",
  "home.emptySubtitle":
    "আয়-ব্যয় হিসাব শুরু করতে একটি গাড়ি তৈরি করুন।",
  "home.deleteCar": "গাড়ি মুছুন",

  "car.new.title": "নতুন গাড়ি",
  "car.new.heroTitle": "একসাথে আরও ভালো",
  "car.new.heroSubtitle":
    "একটি শেয়ার করা গাড়ি তৈরি করুন এবং পরিবার, বন্ধু বা ড্রাইভারের সাথে রিয়েল-টাইমে আয়-ব্যয়ের হিসাব রাখুন।",
  "car.new.create": "নতুন গাড়ি তৈরি করুন",
  "car.new.orJoin": "অথবা বিদ্যমান গাড়িতে যোগ দিন",
  "car.new.enterCode": "গাড়ির কোড লিখুন",
  "car.new.join": "গাড়িতে যোগ দিন",
  "car.new.scan": "QR কোড স্ক্যান করুন",
  "car.new.invalidCode": "সঠিক গাড়ির কোড লিখুন",

  "car.create.title": "গাড়ি তৈরি করুন",
  "car.create.name": "গাড়ির নাম",
  "car.create.namePlaceholder": "আমার গাড়ি",
  "car.create.description": "বিবরণ",
  "car.create.descriptionPlaceholder": "বিবরণ (ঐচ্ছিক)",
  "car.create.button": "গাড়ি তৈরি করুন",

  "car.detail.addEntry": "এন্ট্রি যোগ করুন",
  "car.detail.edit": "গাড়ি সম্পাদনা",
  "car.detail.share": "গাড়ি শেয়ার",
  "car.detail.noEntries": "এখনো কোনো এন্ট্রি নেই",
  "car.detail.addFirstEntry": "এই গাড়িতে প্রথম এন্ট্রি যোগ করুন",
  "car.detail.monthFilter": "মাস",
  "car.detail.allMonths": "সব সময়",
  "car.detail.by": "{name} দ্বারা",
  "car.detail.entriesCount": "{count}টি এন্ট্রি",
  "car.detail.deleteCarTitle": "গাড়ি মুছবেন?",
  "car.detail.deleteCarMessage":
    "এটি আপনার ডিভাইস থেকে গাড়িটি সরিয়ে ফেলবে। অন্য ডিভাইসে থাকা শেয়ার করা কপি প্রভাবিত হবে না।",

  "entry.new.title": "এন্ট্রি যোগ করুন",
  "entry.edit.title": "এন্ট্রি সম্পাদনা",
  "entry.category": "ক্যাটাগরি",
  "entry.amount": "পরিমাণ",
  "entry.amountPlaceholder": "০",
  "entry.date": "তারিখ",
  "entry.datePlaceholder": "YYYY-MM-DD",
  "entry.note": "নোট",
  "entry.notePlaceholder": "নোট লিখুন...",
  "entry.save": "এন্ট্রি সংরক্ষণ",
  "entry.delete": "এন্ট্রি মুছুন",
  "entry.invalidAmount": "সঠিক পরিমাণ লিখুন",
  "entry.invalidDate": "YYYY-MM-DD ব্যবহার করুন",
  "entry.createdBy": "তৈরি করেছেন",
  "entry.createdAt": "তৈরি হয়েছে",

  "category.maintenance": "রক্ষণাবেক্ষণ",
  "category.fuel": "জ্বালানি",
  "category.driverIncome": "ড্রাইভারের আয়",
  "category.incomeWithoutMaintenance": "রক্ষণাবেক্ষণ ছাড়া আয়",
  "category.offline": "অফলাইন",

  "share.title": "গাড়ি শেয়ার",
  "share.subtitle":
    "পরিবার, বন্ধু বা ড্রাইভারের সাথে এই গাড়ির হিসাব শেয়ার করুন।",
  "share.scanTitle": "QR কোড স্ক্যান করুন",
  "share.or": "অথবা",
  "share.button": "গাড়ির কোড শেয়ার করুন",
  "share.message":
    "SyncCarr-এ আমার গাড়িতে যোগ দিন!\n\nএকসাথে হিসাব রাখতে অ্যাপে এই কোডটি পেস্ট করুন:\n\n{code}",
  "share.disclaimer":
    "শুধুমাত্র বিশ্বস্ত মানুষের সাথে গাড়ি শেয়ার করুন। কোড থাকলে যে কেউ যোগ দিতে ও সম্পাদনা করতে পারবে।",

  "scan.permission": "ক্যামেরা ব্যবহারের অনুমতি প্রয়োজন",
  "scan.grant": "অনুমতি দিন",
  "scan.instruction": "ক্যামেরা একটি বৈধ SyncCarr QR কোডের দিকে ধরুন",
  "scan.detected": "QR কোড পাওয়া গেছে!",
  "scan.join": "এই গাড়িতে যোগ দিন",

  "profile.title": "প্রোফাইল",
  "profile.shareApp": "অ্যাপ শেয়ার করুন",
  "profile.rateApp": "অ্যাপ রেট করুন",
  "profile.channel": "চ্যানেল",
  "profile.lastUpdate": "শেষ আপডেট",
  "profile.updateId": "আপডেট আইডি",
  "profile.newUpdate": "নতুন আপডেট উপলব্ধ!",
  "profile.downloadUpdate": "আপডেট ডাউনলোড ও ইনস্টল করুন",
  "profile.noUpdates": "কোনো বাগ ফিক্স নেই",
  "profile.version": "সংস্করণ",
  "profile.shareMessage": "SyncCarr দেখুন!",
  "profile.language": "ভাষা",

  "offline.title": "🔌 আপনি অফলাইনে আছেন",
  "offline.message":
    "আপনি অ্যাপ ব্যবহার চালিয়ে যেতে পারেন! আপনার পরিবর্তনগুলো লোকালি সংরক্ষিত হবে এবং অনলাইনে ফিরে এলে সিঙ্ক হবে।",

  "emojiPicker.title": "ইমোজি নির্বাচন করুন",
  "colorPicker.title": "রঙ নির্বাচন করুন",

  "misc.sampleCarName": "নমুনা গাড়ি",
};

export const translations: Record<Language, Record<TranslationKey, string>> = {
  en,
  bn,
};

export const translate = (
  language: Language,
  key: TranslationKey,
  params?: Record<string, string | number>
) => {
  let value = translations[language][key] ?? translations.en[key] ?? key;
  if (params) {
    Object.entries(params).forEach(([name, replacement]) => {
      value = value.replace(new RegExp(`\\{${name}\\}`, "g"), String(replacement));
    });
  }
  return value;
};
