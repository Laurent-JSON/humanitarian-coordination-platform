import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  CircularProgress,
} from "@mui/material";
import { Trash2, XCircle, CheckCircle, LogOut } from "lucide-react";
import { useAppSelector } from "../../../redux";
import { useState, ReactNode } from "react";
import { truncateText } from "../../../utils/truncateText";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  title?: string;
  description?: string | ReactNode;
  loading?: boolean;
  type?: 'delete' | 'signout';
}

export default function ModalConfirmDelete({
  open,
  onClose,
  onConfirm,
  title,
  description,
  loading = false,
  type = 'delete',
}: Props) {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    await onConfirm();
    setSubmitting(false);
  };

  const displayedTitle = truncateText(title, 28);

  const getIcon = (type: "delete" | "signout") => {
    switch (type) {
      case "delete":
        return <Trash2 size={22} className="text-red-600 dark:text-red-400" />;
      case "signout":
        return <LogOut className="text-blue-600 dark:text-blue-400" size={22} />
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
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
        { getIcon(type) }
        {type === "delete" && (
          <>Supprimer {displayedTitle} ?</>
        )}
        {type === "signout" && (
          <>Déconnexion de la plateforme</>
        )}
      </DialogTitle>

      <DialogContent
        className={`px-6 pt-4 pb-2 text-sm ${
          isDarkMode ? "bg-dark-bg text-gray-300" : "bg-white text-gray-700"
        }`}
      >
        {type === "delete" && (
          <>Cette action est{" "}
          <strong className="text-red-500 dark:text-red-400">irréversible</strong>. <br />
          Êtes-vous sûr de vouloir continuer ?</>
        )}
        {type === "signout" && (
          <>
            <p>Vos données sont sécurisées.</p>
            <p>Merci de faire vivre cette cordination inter-ONG.</p>
          </>
        )}

        { description }
      </DialogContent>

      <Divider className="dark:border-gray-700" />

      <DialogActions
        className={`px-6 py-4 ${
          isDarkMode ? "bg-dark-bg text-gray-200" : "bg-white text-gray-900"
        }`}
      >
        {/* Annuler */}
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
          Annuler
        </Button>

        {/* Supprimer */}
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="error"
          startIcon={
            submitting || loading ? (
              <CircularProgress size={16} sx={{ color: "#fff" }} />
            ) : (
              <CheckCircle size={16} />
            )
          }
          disabled={submitting || loading}
          className="capitalize"
          sx={{
            backgroundColor:
              submitting || loading
                ? isDarkMode
                  ? "#7b1e1e"
                  : "#ef9a9a"
                : undefined,
            "&.Mui-disabled": {
              backgroundColor: isDarkMode ? "#5a1a1a" : "#f3c0c0",
              color: isDarkMode ? "#aaa" : "#888",
            },
            "&:hover": {
              backgroundColor:
                submitting || loading
                  ? isDarkMode
                    ? "#6a1a1a"
                    : "#f76a6a"
                  : undefined,
            },
            opacity: submitting || loading ? 0.85 : 1,
            color: "#fff",
          }}
        >
          { (type === "delete") ? "Supprimer" : "Confirmer" }
        </Button>
      </DialogActions>
    </Dialog>
  );
}
