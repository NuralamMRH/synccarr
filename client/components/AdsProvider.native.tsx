import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import mobileAds, {
  AdsConsent,
  TestIds,
  useAppOpenAdManager,
} from "react-native-google-mobile-ads";
import { getAdmobTestDeviceIdentifiers, getAdUnitIds } from "@/lib/admob";

export type AdsContextValue = {
  adsReady: boolean;
  canRequestAds: boolean;
};

const AdsContext = createContext<AdsContextValue>({
  adsReady: false,
  canRequestAds: false,
});

export const useAds = () => useContext(AdsContext);

const APP_OPEN_COLD_START_WINDOW_MS = 4000;

function AppOpenAdController() {
  const configuredUnitId = useMemo(() => getAdUnitIds().appOpen, []);
  const adUnitId = configuredUnitId ?? (__DEV__ ? TestIds.APP_OPEN : null);
  const { status, showAdIfAvailable } = useAppOpenAdManager({
    adUnitId,
    autoLoad: adUnitId !== null,
  });
  const coldStartHandledRef = useRef(false);
  const coldStartDeadlineRef = useRef<number | null>(null);

  useEffect(() => {
    coldStartDeadlineRef.current = Date.now() + APP_OPEN_COLD_START_WINDOW_MS;
  }, []);

  useEffect(() => {
    if (coldStartHandledRef.current || status !== "loaded") {
      return;
    }
    coldStartHandledRef.current = true;
    const deadline = coldStartDeadlineRef.current;
    if (deadline === null || Date.now() <= deadline) {
      showAdIfAvailable();
    }
  }, [status, showAdIfAvailable]);

  return null;
}

export function AdsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AdsContextValue>({
    adsReady: false,
    canRequestAds: false,
  });

  useEffect(() => {
    let cancelled = false;

    const initializeAds = async (canRequestAds: boolean) => {
      if (cancelled || !canRequestAds) {
        return;
      }
      try {
        await mobileAds().initialize();
        if (!cancelled) {
          setState({ adsReady: true, canRequestAds: true });
        }
      } catch (error) {
        console.warn("[admob] Failed to initialize the Mobile Ads SDK", error);
        if (!cancelled) {
          setState({ adsReady: false, canRequestAds: true });
        }
      }
    };

    const prepareAds = async () => {
      const testDeviceIdentifiers = getAdmobTestDeviceIdentifiers();

      try {
        if (testDeviceIdentifiers.length > 0) {
          await mobileAds().setRequestConfiguration({ testDeviceIdentifiers });
        }
      } catch (error) {
        console.warn("[admob] Failed to set request configuration", error);
      }

      try {
        const consentInfo = await AdsConsent.gatherConsent(
          testDeviceIdentifiers.length > 0
            ? { testDeviceIdentifiers }
            : undefined
        );
        if (!cancelled) {
          setState({
            adsReady: false,
            canRequestAds: consentInfo.canRequestAds,
          });
        }
        await initializeAds(consentInfo.canRequestAds);
      } catch (error) {
        console.warn("[admob] Consent gathering failed", error);
        let canRequestAds = true;
        try {
          const consentInfo = await AdsConsent.getConsentInfo();
          canRequestAds = consentInfo.canRequestAds;
        } catch {}
        if (!cancelled) {
          setState({ adsReady: false, canRequestAds });
        }
        await initializeAds(canRequestAds);
      }
    };

    prepareAds();

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => state, [state]);

  return (
    <AdsContext.Provider value={value}>
      {children}
      {state.adsReady ? <AppOpenAdController /> : null}
    </AdsContext.Provider>
  );
}
