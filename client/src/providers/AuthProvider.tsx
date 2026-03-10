import { createContext, useState, ReactNode } from "react";

type AuthData = {
  user: string;
  pwd: string;
  role: number;
  accessToken: string;
};

type AuthContextType = {
  auth: AuthData | object;
  setAuth: React.Dispatch<React.SetStateAction<AuthData | object>>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type Props = {
  children: ReactNode;
};

export const AuthProvider = ({ children }: Props) => {
  const [auth, setAuth] = useState<AuthData | object>({});

  return (
    <AuthContext.Provider value={{ auth, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
