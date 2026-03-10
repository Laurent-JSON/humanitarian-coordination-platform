import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Button,
  Avatar,
  MenuItem,
  TextField,
  CircularProgress,
} from "@mui/material";
import {
  User2,
  Calendar,
  Activity,
  ArrowRightLeft,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAppSelector } from "../../../../redux";
import { useState, useEffect } from "react";
import { useProjectApi, useUserApi } from "../../../../state/axiosApi";
import { useToast } from "../../../../components/common/toast";
import { truncateText } from "../../../../utils/truncateText";
import { formatFrenchDate } from "../../../../utils/dateFormatter";

interface Props {
  open: boolean;
  onClose: () => void;
  project: any;
}

export default function ModalAssignProjectManager({
  open,
  onClose,
  project,
}: Props) {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  
  const { changeProjectOwner } = useProjectApi();
  const { getEligibleManagers } = useUserApi();
  const toast = useToast();

  useEffect(() => {
    const fetchUsers = async () => {
      if (!open) return;
      
      setIsLoadingUsers(true);
      try {
        const eligibleManagers = await getEligibleManagers();
        setUsers(eligibleManagers);
      } catch (error: any) {
        console.error("Failed to fetch eligible managers", error);
        toast.open(error.response.message || "Erreur lors du chargement des gestionnaires", "error");
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [open, toast]);

  if (!project) return null;

  const handleAssign = async () => {
    if (!selectedUserId) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await changeProjectOwner(project.id, Number(selectedUserId));
      toast.open(
        response.message || "Le gestionnaire a été assigné avec succès", 
        "success"
      );
      onClose();
    } catch (error: any) {
      console.error("Assign error:", error);
      
      const errorMessage = error.response?.data?.message 
        || error.message 
        || "Échec lors du changement de gestionnaire. Veuillez réessayer.";
      
      toast.open(errorMessage, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        className: isDarkMode
          ? "bg-dark-bg text-gray-200"
          : "bg-white text-gray-900",
      }}
    >
      <DialogTitle
        className={`flex items-center gap-3 text-lg font-semibold px-6 pt-6 pb-0 ${
          isDarkMode ? "bg-dark-bg text-gray-100" : "bg-white text-gray-900"
        }`}
      >
        <ArrowRightLeft size={20} />
        Assigner un nouveau gestionnaire
      </DialogTitle>

      <DialogContent
        className={`px-6 pt-4 pb-2 space-y-6 text-sm ${
          isDarkMode ? "bg-dark-bg text-gray-300" : "bg-white text-gray-700"
        }`}
      >
        {/* Détails du projet */}
        <section>
          <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
            Détails du projet
          </h4>
          <div className="mt-2 space-y-2">
            <p className="flex items-center gap-2">
              <User2 size={16} />
              {truncateText(project.title, 50)}
            </p>
            <p className="flex items-center gap-2">
              <Calendar size={16} />
              {formatFrenchDate(project.startDate)} → {formatFrenchDate(project.endDate)}
            </p>
            <p className="flex items-center gap-2">
              <Activity size={16} />
              {project.stats?.isActive ? "Actif" : "Inactif"}
            </p>
          </div>
        </section>

        <Divider className="dark:border-gray-700" />

        {/* Sélection du gestionnaire */}
        <section>
          <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
            Nouveau gestionnaire
          </h4>

          <TextField
            select
            fullWidth
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            label="Sélectionner un utilisateur"
            variant="outlined"
            size="small"
            disabled={isLoadingUsers}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: isDarkMode ? "#e0e0e0" : "#333",
                backgroundColor: isDarkMode ? "#1f1f1f" : "#fff",
              },
              "& .MuiInputLabel-root": {
                color: isDarkMode ? "#aaa" : "#555",
              },
              "& .MuiSvgIcon-root": {
                color: isDarkMode ? "#aaa" : "#555",
              },
            }}
            InputLabelProps={{
              style: {
                color: isDarkMode ? "#aaa" : "#555",
              },
            }}
            SelectProps={{
              MenuProps: {
                PaperProps: {
                  sx: {
                    backgroundColor: isDarkMode ? "#1e1e1e" : "#fff",
                    color: isDarkMode ? "#e0e0e0" : "#111",
                  },
                },
              },
            }}
          >
            {isLoadingUsers ? (
              <MenuItem disabled>
                <div className="flex items-center justify-center w-full">
                  <CircularProgress size={20} />
                </div>
              </MenuItem>
            ) : (
              users.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  <div className="flex items-center gap-3">
                    <Avatar sx={{ width: 24, height: 24 }}>
                      {user.fullName?.[0] || "U"}
                    </Avatar>
                    <span className="text-sm">
                      {user.fullName} —{" "}
                      <span className="text-xs text-gray-500">
                        {user.userCredential?.role || user.role}
                      </span>
                    </span>
                  </div>
                </MenuItem>
              ))
            )}
          </TextField>
        </section>
      </DialogContent>

      <Divider className="dark:border-gray-700" />

      <DialogActions
        className={`px-6 py-4 ${
          isDarkMode ? "bg-dark-bg text-gray-200" : "bg-white text-gray-900"
        }`}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          startIcon={<XCircle size={16} />}
          className="capitalize"
          sx={{
            borderColor: isDarkMode ? "#555" : "#ccc",
            color: isDarkMode ? "#ccc" : "#333",
            "&:hover": {
              backgroundColor: isDarkMode ? "#333" : "#f3f3f3",
            },
          }}
        >
          Fermer
        </Button>

        <Button
          onClick={handleAssign}
          variant="contained"
          color="primary"
          startIcon={
            isSubmitting ? (
              <CircularProgress size={16} sx={{ color: "#fff" }} />
            ) : (
              <CheckCircle size={16} />
            )
          }
          disabled={isSubmitting || !selectedUserId || isLoadingUsers}
          className="capitalize"
          sx={{
            opacity: isSubmitting ? 0.8 : 1,
            backgroundColor: isDarkMode ? "#1976d2" : undefined,
            "&.Mui-disabled": {
              backgroundColor: isDarkMode ? "#2e3b55" : "#e0e0e0",
              color: isDarkMode ? "#aaa" : "#888",
            },
            color: "#fff",
          }}
        >
          Enregistrer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
