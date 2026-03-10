import axios from "../state/axios";
import useAuth from "./useAuth";

const useRefreshToken = () => {
  const { auth, setAuth } = useAuth();

  const refresh = async () => {
    const response = await axios.get("auth/refresh", {
      withCredentials: true,
    });

    const { accessToken, role } = response.data;

    setAuth({
      ...auth, // on copie l'ancien état
      accessToken,
      role,
    });

    return accessToken;
  };

  return refresh;
};

export default useRefreshToken;

