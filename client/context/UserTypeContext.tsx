import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  loadUserType,
  saveUserType,
  UserType,
} from "@/lib/userTypeStorage";

type UserTypeContextType = {
  userType: UserType;
  isReady: boolean;
  setUserType: (userType: UserType) => void;
};

const UserTypeContext = createContext<UserTypeContextType | undefined>(
  undefined
);

export function UserTypeProvider({ children }: { children: React.ReactNode }) {
  const [userType, setUserTypeState] = useState<UserType>("owner");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadUserType().then((savedUserType) => {
      if (!mounted) return;
      if (savedUserType) setUserTypeState(savedUserType);
      setIsReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const setUserType = useCallback((nextUserType: UserType) => {
    setUserTypeState(nextUserType);
    saveUserType(nextUserType);
  }, []);

  const value = useMemo(
    () => ({ userType, isReady, setUserType }),
    [userType, isReady, setUserType]
  );

  return (
    <UserTypeContext.Provider value={value}>
      {children}
    </UserTypeContext.Provider>
  );
}

export function useUserType() {
  const context = useContext(UserTypeContext);
  if (context === undefined) {
    throw new Error("useUserType must be used within a UserTypeProvider");
  }
  return context;
}
