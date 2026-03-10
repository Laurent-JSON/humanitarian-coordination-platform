import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Divider,
  Fade,
} from "@mui/material";
import { useState } from "react";
import { useAppSelector } from "../../../redux";
import { KeyRound, Eye, EyeOff } from "lucide-react";
import { IconButton, InputAdornment } from "@mui/material";

interface PasswordChangeModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (oldPass: string, newPass: string, confirmPass: string) => void;
  loading?: boolean;
}

export const PasswordChangeModal = ({
  open,
  onClose,
  onConfirm,
  loading = false,
}: PasswordChangeModalProps) => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      TransitionComponent={Fade}
      PaperProps={{
        sx: {
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: isDarkMode
            ? "0px 4px 20px rgba(0,0,0,0.5)"
            : "0px 4px 20px rgba(0,0,0,0.1)",
          backgroundColor: isDarkMode ? "#1e1e1e" : "#fff",
          color: isDarkMode ? "#f1f1f1" : "#111",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          fontSize: "1.1rem",
          fontWeight: 600,
          px: 3,
          py: 2.5,
          backgroundColor: isDarkMode ? "#1e1e1e" : "#fff",
        }}
      >
        <KeyRound size={20} strokeWidth={2} />
        Changer le mot de passe
      </DialogTitle>

      <Divider sx={{ borderColor: isDarkMode ? "#333" : "#eee" }} />

      {/* Body */}
      <DialogContent
        sx={{
          px: 3,
          pt: 3,
          pb: 1,
          backgroundColor: isDarkMode ? "#1e1e1e" : "#fff",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <TextField
          label="Ancien mot de passe"
          type={showOld ? "text" : "password"}
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          fullWidth
          variant="outlined"
          InputProps={{
            endAdornment:
              oldPassword.length > 0 ? (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowOld((v) => !v)}
                    edge="end"
                    size="small"
                    sx={{
                      color: isDarkMode ? "#cbd5e1" : "#6b7280",
                      "&:hover": {
                        color: isDarkMode ? "#3ea6ff" : "#1976d2",
                        backgroundColor: "transparent",
                      },
                    }}
                  >
                    {showOld ? <EyeOff size={18} /> : <Eye size={18} />}
                  </IconButton>

                </InputAdornment>
              ) : null,
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              color: isDarkMode ? "#f1f1f1" : "#111",
              backgroundColor: isDarkMode ? "#2a2a2a" : "#fafafa",
              "& fieldset": {
                borderColor: isDarkMode ? "#444" : "#ccc",
              },
              "&:hover fieldset": {
                borderColor: isDarkMode ? "#777" : "#999",
              },
            },
            "& .MuiInputLabel-root": {
              color: isDarkMode ? "#aaa" : "#555",
            },
          }}
        />

        <TextField
          label="Nouveau mot de passe"
          type={showNew ? "text" : "password"}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          fullWidth
          variant="outlined"
          InputProps={{
            endAdornment:
              newPassword.length > 0 ? (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowNew((v) => !v)}
                    edge="end"
                    size="small"
                    sx={{
                      color: isDarkMode ? "#cbd5e1" : "#6b7280",
                      "&:hover": {
                        color: isDarkMode ? "#3ea6ff" : "#1976d2",
                        backgroundColor: "transparent",
                      },
                    }}
                  >
                    {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </IconButton>

                </InputAdornment>
              ) : null,
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              color: isDarkMode ? "#f1f1f1" : "#111",
              backgroundColor: isDarkMode ? "#2a2a2a" : "#fafafa",
              "& fieldset": {
                borderColor: isDarkMode ? "#444" : "#ccc",
              },
              "&:hover fieldset": {
                borderColor: isDarkMode ? "#777" : "#999",
              },
            },
            "& .MuiInputLabel-root": {
              color: isDarkMode ? "#aaa" : "#555",
            },
          }}
        />

        <TextField
          label="Confirmer le nouveau mot de passe"
          type={showConfirm ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          fullWidth
          variant="outlined"
          InputProps={{
            endAdornment:
              confirmPassword.length > 0 ? (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirm((v) => !v)}
                    edge="end"
                    size="small"
                    sx={{
                      color: isDarkMode ? "#cbd5e1" : "#6b7280",
                      "&:hover": {
                        color: isDarkMode ? "#3ea6ff" : "#1976d2",
                        backgroundColor: "transparent",
                      },
                    }}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </IconButton>
                </InputAdornment>
              ) : null,
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              color: isDarkMode ? "#f1f1f1" : "#111",
              backgroundColor: isDarkMode ? "#2a2a2a" : "#fafafa",
              "& fieldset": {
                borderColor: isDarkMode ? "#444" : "#ccc",
              },
              "&:hover fieldset": {
                borderColor: isDarkMode ? "#777" : "#999",
              },
            },
            "& .MuiInputLabel-root": {
              color: isDarkMode ? "#aaa" : "#555",
            },
          }}
        />


      </DialogContent>

      <Divider sx={{ borderColor: isDarkMode ? "#333" : "#eee" }} />

      {/* Footer */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          backgroundColor: isDarkMode ? "#1e1e1e" : "#fff",
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderRadius: "8px",
            borderColor: isDarkMode ? "#555" : "#ccc",
            color: isDarkMode ? "#ccc" : "#333",
            textTransform: "none",
            fontWeight: 500,
            "&:hover": {
              backgroundColor: isDarkMode ? "#2a2a2a" : "#f3f3f3",
            },
          }}
        >
          Annuler
        </Button>

        <Button
          onClick={() => onConfirm(oldPassword, newPassword, confirmPassword)}
          variant="contained"
          disabled={loading}
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            backgroundColor: isDarkMode ? "#3ea6ff" : "#1976d2",
            "&:hover": {
              backgroundColor: isDarkMode ? "#2196f3" : "#1565c0",
            },
            "&.Mui-disabled": {
              backgroundColor: isDarkMode ? "#2e3b55" : "#e0e0e0",
              color: isDarkMode ? "#aaa" : "#888",
            },
            color: "#fff",
            px: 3,
          }}
        >
          {loading ? (
            <CircularProgress size={18} sx={{ color: "#fff" }} />
          ) : (
            "Confirmer"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
