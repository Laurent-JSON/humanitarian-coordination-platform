import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  Tabs,
  Tab,
  CircularProgress,
  Tooltip,
  IconButton,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useAppSelector } from "../../../redux";
import { useOrganizationApi, useUserApi } from "../../../state/axiosApi";
import { PasswordChangeModal } from "./PasswordChangeModal";
import { Copy, Share2 } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../../hooks/useAuth";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const tabs = [
  { key: "general", label: "Paramètres généraux" },
  { key: "account", label: "Compte" },
  { key: "organization", label: "Organisation" },
  { key: "security", label: "Sécurité" },
];

export const SettingsModal = ({ open, onClose }: SettingsModalProps) => {
  // @ts-ignore
  const { auth: { role: roleCode } } = useAuth();
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [activeTab, setActiveTab] = useState("general");
  const [accountSubTab, setAccountSubTab] = useState("credentials");
  const [securitySubTab, setSecuritySubTab] = useState("password");
  const [openPasswordModal, setOpenPasswordModal] = useState(false);

  const { getCurrentUser, changePassword, updateUserProfile } = useUserApi();
  const [userData, setUserData] = useState<Awaited<ReturnType<typeof getCurrentUser>> | null>(null);
  const [loading, setLoading] = useState(true);
  const { regenerateAccessCode } = useOrganizationApi();
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Champs contrôlés
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgCodeAccess, setOrgCodeAccess] = useState("");
  const [orgAddress, setOrgAddress] = useState("");
  const [lang, setLang] = useState("Français");
  const [timezone, setTimezone] = useState("Africa/Kinshasa");

  useEffect(() => {
    if (open) {
      // Toujours revenir aux valeurs par défaut
      setActiveTab("general");
      setAccountSubTab("credentials");
      setSecuritySubTab("password");
      setLoading(true);
      getCurrentUser()
        .then((data) => {
          setUserData(data);

          // initialisation des valeurs contrôlées
          setEmail(data.credentials.email);
          setUsername(data.credentials.username);
          setRole(data.credentials.role);
          setFullName(data.profile.fullName ?? "");
          setPhone(data.profile.phone ?? "");
          setOrgName(data.organization.name);
          setOrgAddress(data.organization.address ?? "");
          setOrgCodeAccess(data.organization.codeAcces);
        })
        .finally(() => setLoading(false));
    }
  }, [open]);

  if (loading) {
    return (
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "12px",
            backgroundColor: isDarkMode ? "#181818" : "#fff",
            color: isDarkMode ? "#f1f1f1" : "#111",
            height: "600px",
          },
        }}
      >
        <div className="flex items-center justify-center h-[600px]">
          <CircularProgress
            sx={{ color: isDarkMode ? "#4dabf7" : "#1976d2" }}
          />
        </div>
      </Dialog>
    );
  }

  
  if (!userData) return null;
  
const handleSave = async () => {
  setIsSaving(true);
  const toastId = toast.loading("Enregistrement des modifications...");
  
  try {
    // Préparez les données de base
    const baseData = {
      email,
      username,
      fullName,
      phone,
      address: userData.profile.address ?? undefined,
    };

    // Préparez les données d'organisation seulement si l'utilisateur a les droits
    const orgData = canEditOrganizationFields() 
      ? {
          organizationName: orgName,
          organizationAddress: orgAddress,
          organizationDescription: userData.organization.description ?? undefined
        }
      : {};

    // Combine les données
    const updateData = {
      ...baseData,
      ...orgData
    };

    // Appel API
    const result = await updateUserProfile(updateData);
    
    // Mise à jour des données locales
    setUserData(prev => ({
      ...prev!,
      credentials: {
        ...prev!.credentials,
        email: result.data.credentials.email,
        username: result.data.credentials.username
      },
      profile: {
        ...prev!.profile,
        fullName: result.data.profile.fullName,
        phone: result.data.profile.phone,
        address: result.data.profile.address
      },
      organization: canEditOrganizationFields() ? {
        ...prev!.organization,
        name: result.data.organization.name,
        address: result.data.organization.address,
        description: result.data.organization.description
      } : prev!.organization
    }));

    toast.success("Modifications enregistrées avec succès!", { id: toastId });
    onClose();
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour:", error);
    
    if (error.response?.data?.message) {
      toast.error(error.response.data.message, { id: toastId });
    } else {
      toast.error("Erreur lors de l'enregistrement", { id: toastId });
    }
  } finally {
    setIsSaving(false);
  }
};

  const canEditOrganizationFields = () => {
    return roleCode === 7000 || roleCode === 4500;
  };

  const inputClass = `w-full rounded-md border px-3 py-2 ${isDarkMode
      ? "bg-[#2a2a2a] border-[#444] text-gray-200"
      : "bg-white border-gray-300 text-gray-800"
    }`;

  const renderAccountContent = () => {
    if (accountSubTab === "credentials") {
      return (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>
          <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />
          <div>
            <label className="block text-sm font-medium mb-1">Nom d’utilisateur</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className={inputClass} />
          </div>
          <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />
          <div>
            <label className="block text-sm font-medium mb-1">Rôle</label>
            <input
              type="text"
              disabled
              value={role}
              className={`w-full rounded-md border px-3 py-2 ${isDarkMode ? "bg-[#2a2a2a] border-[#444] text-gray-400" : "bg-gray-100 text-gray-600"
                }`}
            />
          </div>
        </div>
      );
    } else {
      return (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Nom complet</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
          </div>
          <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />
          <div>
            <label className="block text-sm font-medium mb-1">Téléphone</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
          </div>
        </div>
      );
    }
  };

  const renderSecurityContent = () => {
    if (securitySubTab === "password") {
      return (
        <div className="space-y-6">
          <Button variant="contained" color="primary" fullWidth onClick={() => setOpenPasswordModal(true)}>
            Changer le mot de passe
          </Button>
          <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />
          <Button
            variant="outlined"
            fullWidth
            sx={{
              borderColor: isDarkMode ? "#ff6b6b" : "#d32f2f",
              color: isDarkMode ? "#ff6b6b" : "#d32f2f",
              "&:hover": {
                borderColor: isDarkMode ? "#ff8787" : "#b71c1c",
                color: isDarkMode ? "#ff8787" : "#b71c1c",
                backgroundColor: isDarkMode ? "rgba(255,107,107,0.1)" : "rgba(211,47,47,0.1)",
              },
            }}
          >
            Désactiver le compte
          </Button>
        </div>
      );
    } else {
      return (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">
              Code d’accès organisation
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={orgCodeAccess}
                disabled
                className={`flex-1 rounded-md border px-3 py-2 ${isDarkMode
                    ? "bg-[#2a2a2a] border-[#444] text-gray-400"
                    : "bg-gray-100 text-gray-600"
                  }`}
              />

              {/* Bouton Copier */}
              <Tooltip title="Copier" arrow>
                <IconButton
                  onClick={() => {
                    navigator.clipboard.writeText(orgCodeAccess).then(() => {
                      toast.success("Code copié !");
                    });
                  }}
                  sx={{
                    color: isDarkMode ? "#bbb" : "#555",
                    "&:hover": { color: isDarkMode ? "#fff" : "#000" },
                  }}
                >
                  <Copy size={20} />
                </IconButton>
              </Tooltip>

              {/* Bouton Partager */}
              <Tooltip title="Partager" arrow>
                <IconButton
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: "Code d’accès",
                        text: orgCodeAccess,
                      });
                    } else {
                      alert("Le partage n’est pas supporté sur ce navigateur.");
                    }
                  }}
                  sx={{
                    color: isDarkMode ? "#bbb" : "#555",
                    "&:hover": { color: isDarkMode ? "#fff" : "#000" },
                  }}
                >
                  <Share2 size={20} />
                </IconButton>
              </Tooltip>
            </div>
          </div>

          <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />

          <Tooltip 
            title={!canEditOrganizationFields() 
              ? "Seuls les administrateurs peuvent générer un code d'accès" 
              : ""
            }
          >
            <div>
              <Button
                variant="contained"
                fullWidth
                disabled={isGeneratingCode || !canEditOrganizationFields()}
                onClick={async () => {
                  setIsGeneratingCode(true);
                  try {
                    const { codeAcces } = await regenerateAccessCode();
                    setOrgCodeAccess(codeAcces);
                    toast.success("Nouveau code généré avec succès !");
                  } catch (error) {
                    toast.error("Échec de la génération du code");
                    console.error(error);
                  } finally {
                    setIsGeneratingCode(false);
                  }
                }}
                sx={{
                  backgroundColor: isDarkMode ? "#4dabf7" : "#1976d2",
                  color: "#fff",
                  "&:hover": {
                    backgroundColor: isDarkMode ? "#2196f3" : "#1565c0",
                  },
                  "&.Mui-disabled": {
                    backgroundColor: isDarkMode ? "#2e3b55" : "#e0e0e0",
                    color: isDarkMode ? "#aaa" : "#888",
                  },
                }}
              >
                {isGeneratingCode ? (
                  <>
                    <CircularProgress size={24} sx={{ color: "inherit", mr: 1 }} />
                    Génération...
                  </>
                ) : (
                  "Générer un nouveau code d'accès"
                )}
              </Button>
            </div>
          </Tooltip>
        </div>

      );
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1">Langue</label>
              <select value={lang} onChange={(e) => setLang(e.target.value)} className={inputClass}>
                <option>Français</option>
                <option>Anglais</option>
              </select>
            </div>
            <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />
            <div>
              <label className="block text-sm font-medium mb-1">Fuseau horaire</label>
              <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputClass}>
                <option>Africa/Kinshasa</option>
                <option>UTC</option>
              </select>
            </div>
          </div>
        );
      case "account":
        return (
          <>
            <Tabs
              value={accountSubTab}
              onChange={(_, val) => setAccountSubTab(val)}
              indicatorColor="primary"
              sx={{
                mb: 2,
                "& .MuiTab-root": {
                  color: isDarkMode ? "#bbb" : "#555",
                },
                "& .Mui-selected": {
                  color: isDarkMode ? "#4dabf7" : "#1976d2",
                },
              }}
            >
              <Tab label="Identifiants" value="credentials" />
              <Tab label="Profil" value="profile" />
            </Tabs>
            {renderAccountContent()}
          </>
        );
      case "organization":
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1">Nom de l’organisation</label>
              <Tooltip 
                title={!canEditOrganizationFields() 
                  ? "Seuls les administrateurs peuvent modifier ce champ" 
                  : ""
                }
              >
                <div>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    disabled={!canEditOrganizationFields()}
                    className={`${inputClass} ${
                      !canEditOrganizationFields()
                        ? isDarkMode 
                          ? "bg-[#2a2a2a] border-[#444] text-gray-400" 
                          : "bg-gray-100 text-gray-600"
                        : ""
                    }`}
                  />

                </div>
              </Tooltip>
            </div>
            <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />
            <div>
              <label className="block text-sm font-medium mb-1">Adresse</label>
              <Tooltip 
                title={!canEditOrganizationFields() 
                  ? "Seuls les administrateurs peuvent modifier ce champ" 
                  : ""
                }
              >
                <div>
                  <input
                    type="text" 
                    value={orgAddress} 
                    onChange={(e) => setOrgAddress(e.target.value)} 
                    disabled={!canEditOrganizationFields()}
                    className={`${inputClass} ${
                      !canEditOrganizationFields()
                        ? isDarkMode 
                          ? "bg-[#2a2a2a] border-[#444] text-gray-400" 
                          : "bg-gray-100 text-gray-600"
                        : ""
                    }`}
                  />
                </div>
              </Tooltip>
            </div>
          </div>
        );
      case "security":
        return (
          <>
            <Tabs
              value={securitySubTab}
              onChange={(_, val) => setSecuritySubTab(val)}
              indicatorColor="primary"
              sx={{
                mb: 2,
                "& .MuiTab-root": {
                  color: isDarkMode ? "#bbb" : "#555",
                },
                "& .Mui-selected": {
                  color: isDarkMode ? "#4dabf7" : "#1976d2",
                },
              }}
            >
              <Tab label="Mot de passe & compte" value="password" />
              <Tab label="Accès organisation" value="orgAccess" />
            </Tabs>
            {renderSecurityContent()}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "12px",
          backgroundColor: isDarkMode ? "#181818" : "#fff",
          color: isDarkMode ? "#f1f1f1" : "#111",
          height: "600px",
        },
      }}
    >
      <DialogTitle
        sx={{
          fontSize: "1.1rem",
          fontWeight: 600,
          borderBottom: `1px solid ${isDarkMode ? "#333" : "#ddd"}`,
          backgroundColor: isDarkMode ? "#181818" : "#fff",
          color: isDarkMode ? "#f1f1f1" : "#111",
        }}
      >
        Paramètres
      </DialogTitle>

      <div className="flex h-full">
        {/* Navigation verticale */}
        <div
          className="w-1/3 border-r h-full overflow-y-auto"
          style={{
            borderColor: isDarkMode ? "#333" : "#ddd",
            backgroundColor: isDarkMode ? "#181818" : "#fff",
            color: isDarkMode ? "#f1f1f1" : "#111",
          }}
        >
          {tabs.map((tab) => (
            <div key={tab.key}>
              <div
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-4 cursor-pointer font-medium ${activeTab === tab.key
                    ? isDarkMode
                      ? "bg-[#2a2a2a] text-blue-400"
                      : "bg-gray-100 text-blue-600"
                    : isDarkMode
                      ? "hover:bg-[#202020]"
                      : "hover:bg-gray-50"
                  }`}
              >
                {tab.label}
              </div>
              <Divider sx={{ borderColor: isDarkMode ? "#333" : "#ddd" }} />
            </div>
          ))}
        </div>

        {/* Contenu principal */}
        <DialogContent
          className="w-2/3 h-full overflow-y-auto"
          sx={{
            backgroundColor: isDarkMode ? "#181818" : "#fff",
            color: isDarkMode ? "#f1f1f1" : "#111",
          }}
        >
          {renderContent()}
        </DialogContent>
      </div>

<DialogActions
  sx={{
    borderTop: `1px solid ${isDarkMode ? "#333" : "#ddd"}`,
    backgroundColor: isDarkMode ? "#181818" : "#fff",
  }}
>
  <Button
    onClick={onClose}
    sx={{
      color: isDarkMode ? "#ccc" : "#333",
    }}
  >
    Annuler
  </Button>
  <Button
    variant="contained"
    onClick={handleSave}
    disabled={isSaving}
    sx={{
      backgroundColor: isDarkMode ? "#3ea6ff" : "#1976d2",
      color: "#fff",
      "&:hover": {
        backgroundColor: isDarkMode ? "#2196f3" : "#1565c0",
      },
    }}
  >
    {isSaving ? (
      <>
        <CircularProgress size={24} sx={{ color: "inherit", mr: 1 }} />
        Enregistrement...
      </>
    ) : (
      "Enregistrer"
    )}
  </Button>
</DialogActions>

      <PasswordChangeModal
        open={openPasswordModal}
        onClose={() => setOpenPasswordModal(false)}
        onConfirm={async (oldPass, newPass, confirmPass) => {
          // const { changePassword } = useUserApi(); // récupère la fonction de ton hook
          const toastId = toast.loading("Changement du mot de passe...");

          try {
            // Appel API
            await changePassword(oldPass, newPass, confirmPass);

            toast.success("Mot de passe mis à jour avec succès !", { id: toastId });
            setOpenPasswordModal(false); // ferme le modal seulement si succès
          } catch (error: any) {
            // Gérer les erreurs en fonction du statut renvoyé par le backend
            if (error.response) {
              const { status, data } = error.response;

              if (status === 400) {
                toast.error(data.message || "Champs invalides ou mot de passe faible", { id: toastId });
              } else if (status === 401) {
                toast.error(data.message || "Mot de passe actuel incorrect", { id: toastId });
              } else if (status === 403) {
                toast.error(data.message || "Compte verrouillé. Contactez le support.", { id: toastId });
              } else if (status === 404) {
                toast.error("Utilisateur introuvable", { id: toastId });
              } else {
                toast.error("Erreur lors du changement de mot de passe", { id: toastId });
              }
            } else {
              // Erreur réseau ou autre
              toast.error("Impossible de contacter le serveur", { id: toastId });
            }
            console.error("Erreur changement mot de passe:", error);
          }
        }}
      />

    </Dialog>
  );
};

