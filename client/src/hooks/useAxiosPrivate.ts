import { axiosPrivate } from "../state/axios";
import { useEffect } from "react";
import useRefreshToken from "./useRefreshToken";
import useAuth from "./useAuth";
import { useNavigate } from "react-router-dom";

interface AuthData {
  accessToken?: string;
  role?: number;
}

const useAxiosPrivate = () => {
  const refresh = useRefreshToken();
  const { auth, setAuth } = useAuth() as { auth: AuthData; setAuth: (auth: AuthData) => void };
  const navigate = useNavigate();

  useEffect(() => {
    const requestIntercept = axiosPrivate.interceptors.request.use(
      config => {
        if (!config.headers['authorization'] && auth.accessToken) {
          config.headers['authorization'] = `Bearer ${auth.accessToken}`;
        }
        return config;
      }, 
      error => Promise.reject(error)
    );

    const responseIntercept = axiosPrivate.interceptors.response.use(
      response => response,
      async error => {
        const prevRequest = error?.config;
        if (error?.response?.status === 403 && !prevRequest?.sent) {
          prevRequest.sent = true;
          try {
            const newAccessToken = await refresh();
            prevRequest.headers['authorization'] = `Bearer ${newAccessToken}`;
            return axiosPrivate(prevRequest);
          } catch (refreshError) {
            if ([401, 403].includes((refreshError as any)?.response?.status)) {
              setAuth({});
              navigate("/auth/signin", { state: { from: window.location.pathname } });
            }
            return Promise.reject(refreshError);
          }
        }

        if (error?.response?.status === 401) {
          setAuth({});
          navigate("/auth/signin", { state: { from: window.location.pathname } });
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axiosPrivate.interceptors.request.eject(requestIntercept);
      axiosPrivate.interceptors.response.eject(responseIntercept);
    };
  }, [auth, refresh, setAuth, navigate]);

  return axiosPrivate;
};

export default useAxiosPrivate;

