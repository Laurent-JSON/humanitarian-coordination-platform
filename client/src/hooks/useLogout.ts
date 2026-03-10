import axios from "../state/axios";
import useAuth from "./useAuth";
import { useToast } from "./useToast";

const useLogout = () => {
  const { setAuth } = useAuth();
  const toast = useToast();

  const logout = async () => {
    try {
      const response = await axios("/auth/signout", {
        withCredentials: true,
      });

      if (response.status === 204 || response.status === 200) {
        setAuth({});
        toast.open("Vous etes maintenant déconnecté de la plateforme", "success");
      } else {
        toast.open("Déconnexion inattendue. Essayez encore.", "error");
      }
    } catch (err) {
      console.error("Erreur pendant la déconnexion :", err);
      toast.open("Une erreur s’est produite lors de la déconnexion.", "error");
    }
  };

  return logout;
};

export default useLogout;
