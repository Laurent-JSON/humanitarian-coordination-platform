import { useEffect, useState, useRef } from "react";
import { Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useRefreshToken from "../../hooks/useRefreshToken";
import { useToast } from "../../components/common/toast";
import { Orbit } from "@uiball/loaders";

const PersistLogin = () => {
  const [isLoading, setIsLoading] = useState(true);
  const refresh = useRefreshToken();
  const { auth } = useAuth();
  const toast = useToast();

  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const verifyRefreshToken = async () => {
      try {
        await refresh();
      } catch (err: any) {
        const errorMsg = err?.response?.data?.error || "Session expirée ou rafraîchissement échoué";
        // console.log("🚀 ~ verifyRefreshToken ~ err:", err);
        toast.open(errorMsg, "error");
      } finally {
        setIsLoading(false);
      }
    };

    if (!auth || typeof auth !== "object" || !("accessToken" in auth)) {
      verifyRefreshToken();
    } else {
      setIsLoading(false);
    }
  }, []);

  return isLoading ? (
    <div className="flex h-screen w-screen items-center justify-center bg-white text-black dark:bg-dark-bg dark:text-white transition-colors duration-200">
      <div className="flex flex-col items-center gap-4">
        <Orbit size={50} color="#3b82f6" />
        <span className="text-lg font-medium">Chargement du système...</span>
      </div>
    </div>
  ) : (
    <Outlet />
  );
};

export default PersistLogin;

