import { createContext, useContext, useMemo, useState } from "react";

export interface NutritionInfo {
  brand?: string;
  name: string;
  image: string;
  servingSize: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  healthRating: string;
  cholesterol: number | null;
  sodium: number | null;
  saturatedFat: number | null;
  sugars: number | null;
  salt: number | null;
  allergens: string[];
  traces: string[];
  ingredients: string;
}

interface ScanContextType {
  nutritionInfo: NutritionInfo | null;
  setNutritionInfo: React.Dispatch<React.SetStateAction<NutritionInfo | null>>;
}

const ScanContext = createContext<ScanContextType | null>(null);

export const useScanContext = () => {
  const context = useContext(ScanContext);
  if (context === null) {
    throw new Error("useScanContext must be used within a ScanProvider");
  }
  return context;
};

export default function ScanContextProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [nutritionInfo, setNutritionInfo] = useState<NutritionInfo | null>(
    null
  );

  const value = useMemo(
    () => ({
      nutritionInfo,
      setNutritionInfo,
    }),
    [nutritionInfo, setNutritionInfo]
  );
  return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
}
