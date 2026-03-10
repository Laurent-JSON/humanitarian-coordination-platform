import React, { useState, useEffect } from "react";
import { Menu, Moon, Search, Settings, Sun, User } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../../redux";
import { setIsDarkMode, setIsSidebarCollapsed, setProjectSearchQuery } from "../../../state";
import useLogout from "../../../hooks/useLogout";
import ModalConfirmDelete from "../ModalConfirmDelete";
import { SettingsModal } from "../../../dashboard/routes/settings/SettingsModal";
import { useUserApi } from "../../../state/axiosApi";

const Navbar: React.FC = () => {
  const [openSettings, setOpenSettings] = useState(false);
  const dispatch = useAppDispatch();
  const isSidebarCollapsed = useAppSelector(
    (state) => state.global.isSidebarCollapsed,
  );
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const logout = useLogout();
  const { getCurrentUser } = useUserApi(); // Récupérez la fonction

  // Remplacez les données statiques par un état dynamique
  const [currentUser, setCurrentUser] = useState<{
    credentials?: {
      username: string;
    };
    profile?: {
      profilePictureUrl: string | null;
      fullName: string | null;
    };
  } | null>(null);

  // Chargez les données utilisateur au montage du composant
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userData = await getCurrentUser();
        setCurrentUser(userData);
      } catch (error) {
        console.error("Failed to fetch user data", error);
      }
    };

    fetchUserData();
  }, []);

  const handleSignOut = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = async () => {
    await logout();
    setShowLogoutConfirm(false);
  };

  const getShortName = (fullName: string | null | undefined): string => {
  if (!fullName?.trim()) return "Utilisateur";
  
  const parts = fullName.trim().split(/\s+/);
  const titlePrefixes = ['Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Ass.', 'Pr.', 'M.', 'Prof.', 'Ing.', 'Ir.'];
  
  // Si le premier mot est un titre et qu'il y a au moins 2 mots
  if (parts.length > 1 && titlePrefixes.includes(parts[0])) {
    return `${parts[0]} ${parts[1]}`;
  }
  
  return parts[0];
};

  return (
    <div className="flex items-center justify-between bg-white px-4 py-3 dark:bg-black">
      {/* Search Bar + Collapse */}
      <div className="flex items-center gap-8">
        {isSidebarCollapsed && (
          <button
            onClick={() => dispatch(setIsSidebarCollapsed(!isSidebarCollapsed))}
          >
            <Menu className="h-8 w-8 dark:text-white" />
          </button>
        )}

        <div className="relative flex h-min w-[200px]">
          <Search className="absolute left-[4px] top-1/2 h-5 w-5 -translate-y-1/2 transform dark:text-white" />
          <input
            type="search"
            placeholder="Search..."
            className="w-full rounded border-none bg-gray-100 p-2 pl-8 placeholder-gray-500 focus:outline-none dark:bg-gray-700 dark:text-white dark:placeholder-white"
            onChange={(e) => dispatch(setProjectSearchQuery(e.target.value))}
          />
        </div>
      </div>

      {/* Right Icons */}
      <div className="flex items-center">
        <button
          onClick={() => dispatch(setIsDarkMode(!isDarkMode))}
          className={`rounded p-2 ${
            isDarkMode ? "dark:hover:bg-gray-700" : "hover:bg-gray-100"
          }`}
        >
          {isDarkMode ? (
            <Sun className="h-6 w-6 dark:text-white" />
          ) : (
            <Moon className="h-6 w-6 dark:text-white" />
          )}
        </button>

        <button
          onClick={() => setOpenSettings(true)}
          className={`h-min w-min rounded p-2 ${
            isDarkMode ? "dark:hover:bg-gray-700" : "hover:bg-gray-100"
          }`}
        >
          <Settings className="h-6 w-6 dark:text-white" />
        </button>

        <div className="ml-2 mr-5 hidden min-h-[2em] w-[0.1rem] bg-gray-200 md:inline-block"></div>

        <div className="hidden items-center justify-between md:flex">
          <a
            href="/coordination"
            className="align-center flex h-9 w-9 justify-center"
            title="Aller vers la page de coordination"
          >
            {currentUser?.profile?.profilePictureUrl ? (
              <img
                src={`https://pm-s3-images.s3.us-east-2.amazonaws.com/${currentUser.profile.profilePictureUrl}`}
                alt={currentUser.credentials?.username || "User Profile Picture"}
                width={100}
                height={50}
                className="h-full rounded-full object-cover"
              />
            ) : (
              <User className="h-6 w-6 cursor-pointer self-center rounded-full dark:text-white" />
            )}
          </a>
          <span className="mx-3 text-gray-800 dark:text-white">
            {getShortName(currentUser?.profile?.fullName) || "Utilisateur"}
          </span>
          <button
            className="hidden rounded bg-blue-400 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 md:block"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <ModalConfirmDelete
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        type={"signout"}
      />
      
      {/* Modal des paramètres */}
      <SettingsModal
        open={openSettings}
        onClose={() => setOpenSettings(false)}
      />
    </div>
  );
};

export default Navbar;
