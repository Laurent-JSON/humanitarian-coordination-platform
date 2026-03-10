import { createContext } from "react";

export type AuthData = {
  user: string;
  pwd: string;
  role: number;
  accessToken: string;
  profileId: string;
};

export type AuthContextType = {
  auth: AuthData | object;
  setAuth: React.Dispatch<React.SetStateAction<AuthData | object>>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export default AuthContext;
