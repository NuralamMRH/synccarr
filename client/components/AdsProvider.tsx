import React, { createContext, useContext, useMemo } from "react";

export type AdsContextValue = {
  adsReady: boolean;
  canRequestAds: boolean;
};

const AdsContext = createContext<AdsContextValue>({
  adsReady: false,
  canRequestAds: false,
});

export const useAds = () => useContext(AdsContext);

export function AdsProvider({ children }: { children: React.ReactNode }) {
  const value = useMemo(
    () => ({ adsReady: false, canRequestAds: false }),
    []
  );

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
}
