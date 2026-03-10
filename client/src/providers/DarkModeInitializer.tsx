import { useEffect } from "react";
import { useAppSelector } from "../redux";

const DarkModeInitializer = () => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  return null; // Ce composant n'affiche rien, il applique juste le mode dark
};

export default DarkModeInitializer;
