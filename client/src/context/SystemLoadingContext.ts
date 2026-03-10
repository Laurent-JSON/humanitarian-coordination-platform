import { createContext } from "react";

export type SystemLoadingContextType = {
  isSystemLoading: boolean;
  setIsSystemLoading: React.Dispatch<React.SetStateAction<boolean>>;
};

export const SystemLoadingContext = createContext<SystemLoadingContextType | undefined>(undefined);
