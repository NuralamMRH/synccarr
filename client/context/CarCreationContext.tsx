import React, { createContext, useContext, useState } from "react";

type CarCreationContextType = {
  selectedEmoji: string;
  selectedColor: string;
  setSelectedEmoji: (emoji: string) => void;
  setSelectedColor: (color: string) => void;
};

const CarCreationContext = createContext<CarCreationContextType | undefined>(
  undefined
);

export function CarCreationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedEmoji, setSelectedEmoji] = useState("🚗");
  const [selectedColor, setSelectedColor] = useState("#9CCAFF");

  return (
    <CarCreationContext.Provider
      value={{
        selectedEmoji,
        selectedColor,
        setSelectedEmoji,
        setSelectedColor,
      }}
    >
      {children}
    </CarCreationContext.Provider>
  );
}

export function useCarCreation() {
  const context = useContext(CarCreationContext);
  if (context === undefined) {
    throw new Error("useCarCreation must be used within a CarCreationProvider");
  }
  return context;
}
