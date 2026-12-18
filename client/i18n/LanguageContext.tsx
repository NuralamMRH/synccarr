import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Language } from "./types";
import { TranslationKey, translate } from "./translations";
import { loadLanguage, saveLanguage } from "@/lib/languageStorage";

type LanguageContextType = {
  language: Language | null;
  isReady: boolean;
  setLanguage: (language: Language) => void;
  t: (
    key: TranslationKey,
    params?: Record<string, string | number>
  ) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadLanguage().then((savedLanguage) => {
      if (!mounted) return;
      setLanguageState(savedLanguage);
      setIsReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    saveLanguage(nextLanguage);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(language ?? "en", key, params),
    [language]
  );

  const value = useMemo(
    () => ({ language, isReady, setLanguage, t }),
    [language, isReady, setLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
