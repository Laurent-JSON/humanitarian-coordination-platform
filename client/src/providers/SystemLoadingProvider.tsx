import { useState, ReactNode } from "react";
import { SystemLoadingContext } from "../context/SystemLoadingContext";

type Props = {
  children: ReactNode;
};

export const SystemLoadingProvider = ({ children }: Props) => {
  const [isSystemLoading, setIsSystemLoading] = useState(false);

  const value = { isSystemLoading, setIsSystemLoading };

  return (
    <SystemLoadingContext.Provider value={value}>
      {children}
    </SystemLoadingContext.Provider>
  );
};
