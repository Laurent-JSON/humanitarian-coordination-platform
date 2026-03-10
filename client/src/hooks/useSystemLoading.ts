// src/hooks/useSystemLoading.ts
import { useContext } from "react";
import { SystemLoadingContext, SystemLoadingContextType } from "../context/SystemLoadingContext";

export const useSystemLoading = (): SystemLoadingContextType => {
  const context = useContext(SystemLoadingContext);
  if (!context) {
    throw new Error("useSystemLoading must be used within a SystemLoadingProvider");
  }
  return context;
};
