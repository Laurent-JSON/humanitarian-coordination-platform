// components/dashboard/RoleChangeModal.tsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Divider,
  Fade,
} from "@mui/material";
import { useState } from "react";
import { useAppSelector } from "../../../redux";
import { UserCog } from "lucide-react";
import { Role } from "../../../state/api";

// interface RoleChangeModalProps {
//   open: boolean;
//   onClose: () => void;
//   onConfirm: (newRole: string) => void;
//   currentRole: string;
//   userName: string;
//   loading?: boolean;
// }

interface RoleChangeModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (newRole: Role) => void;
  currentRole: Role;
  userName: string;
  loading?: boolean;
}

export const RoleChangeModal = ({
  open,
  onClose,
  onConfirm,
  currentRole,
  userName,
  loading = false,
}: RoleChangeModalProps) => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [selectedRole, setSelectedRole] = useState(currentRole);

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
        <UserCog size={20} strokeWidth={2} />
        Modifier le rôle de <span style={{ fontWeight: 700 }}>{userName}</span>
      </DialogTitle>

      {/* Divider */}
      <Divider sx={{ borderColor: isDarkMode ? "#333" : "#eee" }} />

      {/* Body */}
      <DialogContent
        sx={{
          px: 3,
          pt: 3,
          pb: 1,
          backgroundColor: isDarkMode ? "#1e1e1e" : "#fff",
        }}
      >
        <FormControl fullWidth>
          <InputLabel
            id="role-select-label"
            sx={{
              color: isDarkMode ? "#aaa" : "#555",
              "&.Mui-focused": {
                color: isDarkMode ? "#fff" : "#111",
              },
            }}
          >
            Nouveau Rôle
          </InputLabel>
          <Select
            labelId="role-select-label"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as Role)}
            sx={{
              mt: 1,
              borderRadius: "10px",
              color: isDarkMode ? "#f1f1f1" : "#111",
              backgroundColor: isDarkMode ? "#2a2a2a" : "#fafafa",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: isDarkMode ? "#444" : "#ccc",
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: isDarkMode ? "#777" : "#999",
              },
              "& .MuiSvgIcon-root": {
                color: isDarkMode ? "#bbb" : "#555",
              },
            }}
            MenuProps={{
              PaperProps: {
                sx: {
                  backgroundColor: isDarkMode ? "#2a2a2a" : "#fff",
                  color: isDarkMode ? "#f1f1f1" : "#111",
                  borderRadius: "8px",
                  boxShadow: isDarkMode
                    ? "0px 2px 12px rgba(0,0,0,0.5)"
                    : "0px 2px 12px rgba(0,0,0,0.1)",
                },
              },
            }}
          >
            <MenuItem value="user">Utilisateur</MenuItem>
            <MenuItem value="manager">Gestionnaire</MenuItem>
            <MenuItem value="admin">Administrateur</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>

      {/* Divider */}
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
          onClick={() => onConfirm(selectedRole)}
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
