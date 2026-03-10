import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  CircularProgress,
  Box,
  Typography,
} from "@mui/material";
import { useState, useCallback } from "react";
import { useAppSelector } from "../../../redux";
import { Upload, MapPin, Users, Home, Tent } from "lucide-react";


interface HumanitarianImageSelectModalProps {
  open: boolean;
  onClose: () => void;
  onImageSelect: (file: File) => Promise<void>; // Modifié pour inclure Promise
}

export const HumanitarianImageSelectModal = ({ 
  open, 
  onClose, 
  onImageSelect 
}: HumanitarianImageSelectModalProps) => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
      
      if (selectedFile.size > 5 * 1024 * 1024) {
        alert("La taille maximale autorisée est de 5MB");
        return;
      }

      setIsLoading(true);
      
      try {
        await onImageSelect(selectedFile); // Utilisez directement la prop passée
      } finally {
        setIsLoading(false);
      }
    }
  }, [onImageSelect]);

  const handleClose = useCallback(() => {
    setPreview(null);
    onClose();
  }, [onClose]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "12px",
          backgroundColor: isDarkMode ? "#181818" : "#fff",
          color: isDarkMode ? "#f1f1f1" : "#111",
          height: "650px",
          maxWidth: "1200px",
          width: "1200px",
        },
      }}
    >
      <DialogTitle
        sx={{
          fontSize: "1.2rem",
          fontWeight: 600,
          borderBottom: `1px solid ${isDarkMode ? "#333" : "#ddd"}`,
          backgroundColor: isDarkMode ? "#181818" : "#fff",
          color: isDarkMode ? "#f1f1f1" : "#111",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <MapPin color={isDarkMode ? "#4dabf7" : "#1976d2"} />
        Sélectionner une image pour la zone d'intervention
      </DialogTitle>

      <DialogContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: preview ? "flex-start" : "center",
          gap: "20px",
          backgroundColor: isDarkMode ? "#181818" : "#fff",
          color: isDarkMode ? "#f1f1f1" : "#111",
          padding: "30px",
          overflowY: "auto",
        }}
      >
        {isLoading ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              gap: "20px",
            }}
          >
            <CircularProgress
              size={60}
              sx={{ color: isDarkMode ? "#4dabf7" : "#1976d2" }}
            />
            <Typography variant="body1">
              Traitement de l'image sélectionnée...
            </Typography>
          </Box>
        ) : preview ? (
          <>
            <Box
              sx={{
                width: "100%",
                height: "350px",
                borderRadius: "8px",
                overflow: "hidden",
                position: "relative",
                boxShadow: isDarkMode 
                  ? "0 4px 20px rgba(0,0,0,0.5)" 
                  : "0 4px 20px rgba(0,0,0,0.1)",
              }}
            >
              <img
                src={preview}
                alt="Aperçu de la zone"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)",
                  padding: "15px",
                  color: "#fff",
                }}
              >
                <Typography variant="h6">Nouvelle zone d'intervention</Typography>
                <Typography variant="body2">
                  Image sélectionnée pour documentation humanitaire
                </Typography>
              </Box>
            </Box>
            
            <Box
              sx={{
                display: "flex",
                gap: "15px",
                marginTop: "20px",
              }}
            >
              <Button
                variant="outlined"
                onClick={() => setPreview(null)}
                sx={{
                  borderColor: isDarkMode ? "#4dabf7" : "#1976d2",
                  color: isDarkMode ? "#4dabf7" : "#1976d2",
                }}
              >
                Changer d'image
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  onClose();
                  setPreview(null);
                }}
                sx={{
                  backgroundColor: isDarkMode ? "#4dabf7" : "#1976d2",
                  color: "#fff",
                }}
              >
                Confirmer la sélection
              </Button>
            </Box>
          </>
        ) : (
          <>
            <Box
  sx={{
    width: "110px",            // un peu moins large
    height: "110px",           // légèrement réduit
    borderRadius: "50%",       // bien arrondi
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "20px",
    padding: "10px",
    backgroundColor: isDarkMode ? "#2a2a2a" : "#f0f0f0",
    marginBottom: "20px",
  }}
>
  <Upload
    size={55}                           // légèrement plus petit
    color={isDarkMode ? "#888" : "#888"} // gris plus foncé que le fond
  />
</Box>


            <Typography 
              variant="h6" 
              sx={{ 
                textAlign: "center",
                marginBottom: "10px",
              }}
            >
              Documenter la nouvelle zone
            </Typography>

            <Typography 
              variant="body1" 
              sx={{ 
                textAlign: "center",
                color: isDarkMode ? "#aaa" : "#666",
                maxWidth: "700px",
                marginBottom: "30px",
              }}
            >
              Ajoutez une image pour identifier un camp, un village ou une zone de déplacement.
              Cela aidera les équipes sur le terrain à mieux coordonner les interventions.
            </Typography>

            <Box
              sx={{
                display: "flex",
                gap: "15px",
                marginBottom: "30px",
              }}
            >
              {[
                { icon: <Tent size={24} />, label: "Camp" },
                { icon: <Home size={24} />, label: "Village" },
                { icon: <Users size={24} />, label: "Communauté" },
                { icon: <MapPin size={24} />, label: "Zone" },
              ].map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                    padding: "15px",
                    borderRadius: "8px",
                    backgroundColor: isDarkMode ? "#2a2a2a" : "#f5f5f5",
                    minWidth: "100px",
                  }}
                >
                  {item.icon}
                  <Typography variant="body2">{item.label}</Typography>
                </Box>
              ))}
            </Box>

            <input
              accept="image/*"
              id="humanitarian-image-upload"
              type="file"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <label htmlFor="humanitarian-image-upload">
              <Button
                variant="contained"
                component="span"
                size="large"
                sx={{
                  borderRadius: "28px",
                  padding: "12px 30px",
                  backgroundColor: isDarkMode ? "#3ea6ff" : "#1976d2",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: "1rem",
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": {
                    backgroundColor: isDarkMode ? "#2196f3" : "#1565c0",
                    boxShadow: "none",
                  },
                }}
              >
                Sélectionner une image
              </Button>
            </label>

            <Typography
              variant="caption"
              sx={{
                display: "block",
                color: isDarkMode ? "#666" : "#999",
                textAlign: "center",
                marginTop: "15px",
                fontSize: "0.8rem",
              }}
            >
              Formats acceptés: JPG, PNG, GIF (max. 5MB)
            </Typography>
          </>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          borderTop: `1px solid ${isDarkMode ? "#333" : "#ddd"}`,
          backgroundColor: isDarkMode ? "#181818" : "#fff",
          padding: "15px",
        }}
      >
        <Button
          onClick={handleClose}
          sx={{
            color: isDarkMode ? "#ccc" : "#666",
          }}
        >
          {preview ? "Annuler" : "Fermer"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};