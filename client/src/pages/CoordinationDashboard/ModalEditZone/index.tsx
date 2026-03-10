import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
  Button,
  CircularProgress,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  Box,
  Typography,
} from "@mui/material";
import { useState, useEffect } from "react";
import { MapPin, PlusCircle, XCircle, CheckCircle } from "lucide-react";
import { useAppSelector } from "../../../redux";
import { useZoneApi } from "../../../state/axiosApi";
import { PriorityLevel, Zone } from "../../../state/api";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  zone: Zone;
}

export default function ModalEditZone({ open, onClose, onSuccess, zone }: Props) {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const { updateZone } = useZoneApi();
  
  const [formData, setFormData] = useState({
    name: "",
    type: "site" as "site" | "camp" | "community",
    priorityLevel: "medium" as "medium" | "low" | "high" | "critical" | "emergency",
    securityLevel: "unknown" as "unknown" | "secure" | "moderate" | "high_risk" | "no_access",
    accessibility: "unknown" as "unknown" | "fully_accessible" | "partially_accessible" | "inaccessible",
    affectedPopulation: "" as string | number,
  });
  
  const [mainNeeds, setMainNeeds] = useState<string[]>([]);
  const [inputNeed, setInputNeed] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  // Pré-remplir le formulaire avec les données de la zone
  useEffect(() => {
    if (zone) {
      setFormData({
        name: zone.name,
        type: zone.type,
        priorityLevel: zone.priorityLevel,
        securityLevel: zone.securityLevel,
        accessibility: zone.accessibility,
        affectedPopulation: zone.affectedPopulation || "",
      });
      setMainNeeds(zone.mainNeeds || []);
    }
  }, [zone]);

  const handleAddNeed = () => {
    if (inputNeed.trim() && !mainNeeds.includes(inputNeed.trim())) {
      setMainNeeds([...mainNeeds, inputNeed.trim()]);
      setInputNeed("");
    }
  };

  const handleRemoveNeed = (need: string) => {
    setMainNeeds(mainNeeds.filter(n => n !== need));
  };

  const handleSubmit = async () => {
    if (formData.affectedPopulation !== "" && Number(formData.affectedPopulation) <= 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await updateZone(zone.id, {
        ...formData,
        mainNeeds,
        affectedPopulation: formData.affectedPopulation === "" 
          ? null 
          : Number(formData.affectedPopulation),
      });

      setFeedback({
        open: true,
        message: `Zone "${formData.name}" mise à jour avec succès`,
        severity: "success"
      });
      
      onSuccess?.();
      setTimeout(() => onClose(), 2000);
    } catch (error: any) {
      setFeedback({
        open: true,
        message: error.response?.data?.message || "Erreur lors de la mise à jour de la zone",
        severity: "error"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (field === 'affectedPopulation') {
      const value = e.target.value;
      if (value === '' || (!isNaN(Number(value)) && Number(value) > 0)) {
        setFormData({ ...formData, [field]: value === '' ? '' : Number(value) });
      }
    } else {
      setFormData({ ...formData, [field]: e.target.value });
    }
  };

  const handleSelectChange = (field: keyof typeof formData) => (e: any) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        className: isDarkMode
          ? "bg-[#1f1f1f] text-gray-100"
          : "bg-white text-gray-900 shadow-xl rounded-xl",
      }}
    >
      <DialogTitle className="flex items-center gap-3 px-6 pt-6 pb-2 text-2xl font-semibold">
        <MapPin size={24} className="text-primary" />
        Modifier la zone {zone?.name}
      </DialogTitle>

      <DialogContent className="px-6 py-4 space-y-6 text-sm">
        <p className="text-gray-500 dark:text-gray-400">
          Cette interface vous permet de modifier les informations de cette zone géographique.
        </p>

        <div className="space-y-4">
          <TextField
            label="Nom de la zone"
            value={formData.name}
            onChange={handleChange("name")}
            placeholder="Ex : Quartier Hoho, Zone Est, etc."
            fullWidth
            variant="outlined"
            size="small"
            required
          />

          <FormControl fullWidth size="small">
            <InputLabel>Type de zone</InputLabel>
            <Select
              value={formData.type}
              onChange={handleSelectChange("type")}
              label="Type de zone"
            >
              <MenuItem value="site">Site</MenuItem>
              <MenuItem value="camp">Camp</MenuItem>
              <MenuItem value="community">Communauté</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel>Niveau de priorité</InputLabel>
            <Select
              value={formData.priorityLevel}
              onChange={handleSelectChange("priorityLevel")}
              label="Niveau de priorité"
            >
              <MenuItem value="low">Faible</MenuItem>
              <MenuItem value="medium">Moyen</MenuItem>
              <MenuItem value="high">Élevée</MenuItem>
              <MenuItem value="critical">Critique</MenuItem>
              <MenuItem value="emergency">Urgence</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel>Niveau de sécurité</InputLabel>
            <Select
              value={formData.securityLevel}
              onChange={handleSelectChange("securityLevel")}
              label="Niveau de sécurité"
            >
              <MenuItem value="unknown">Inconnu</MenuItem>
              <MenuItem value="secure">Sécurisé</MenuItem>
              <MenuItem value="moderate">Modéré</MenuItem>
              <MenuItem value="high_risk">Haut risque</MenuItem>
              <MenuItem value="no_access">Accès impossible</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel>Accessibilité</InputLabel>
            <Select
              value={formData.accessibility}
              onChange={handleSelectChange("accessibility")}
              label="Accessibilité"
            >
              <MenuItem value="unknown">Inconnu</MenuItem>
              <MenuItem value="fully_accessible">Totalement accessible</MenuItem>
              <MenuItem value="partially_accessible">Partiellement accessible</MenuItem>
              <MenuItem value="inaccessible">Inaccessible</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Population affectée"
            value={formData.affectedPopulation}
            onChange={handleChange("affectedPopulation")}
            type="number"
            placeholder="Estimation du nombre de personnes affectées"
            fullWidth
            variant="outlined"
            size="small"
            inputProps={{ 
              min: 1,
              step: 1
            }}
            error={formData.affectedPopulation !== '' && Number(formData.affectedPopulation) <= 0}
            helperText={
              formData.affectedPopulation !== '' && Number(formData.affectedPopulation) <= 0 
                ? "La population doit être un nombre positif" 
                : ""
            }
          />

          <div>
            <label className={`text-sm font-medium ${isDarkMode ? "text-gray-300" : "text-gray-700"} mb-1 block`}>
              Besoins principaux
            </label>
            <div className="flex gap-2 mb-2">
              <TextField
                value={inputNeed}
                onChange={(e) => setInputNeed(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddNeed()}
                size="small"
                placeholder="Ex : déplacés, nutrition, santé"
                fullWidth
              />
              <Button
                onClick={handleAddNeed}
                variant="contained"
                color="primary"
                startIcon={<PlusCircle size={16} />}
              >
                Ajouter
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {mainNeeds.map((need, i) => (
                <Chip
                  key={i}
                  label={need}
                  onDelete={() => handleRemoveNeed(need)}
                  className="capitalize"
                />
              ))}
            </div>
          </div>
        </div>
      </DialogContent>

      <Divider className="dark:border-gray-700" />

      <DialogActions className="px-6 py-4 flex justify-end gap-3">
        <Button
          onClick={onClose}
          variant="outlined"
          startIcon={<XCircle size={16} />}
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

        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!formData.name || isSubmitting || 
            (formData.affectedPopulation !== "" && Number(formData.affectedPopulation) <= 0)}
          startIcon={
            isSubmitting ? (
              <CircularProgress size={16} sx={{ color: "#fff" }} />
            ) : (
              <CheckCircle size={16} />
            )
          }
          sx={{
            backgroundColor: isDarkMode ? "#1976d2" : undefined,
            color: "#fff",
            "&.Mui-disabled": {
              backgroundColor: isDarkMode ? "#2e3b55" : "#e0e0e0",
              color: isDarkMode ? "#aaa" : "#888",
            },
          }}
        >
          Mettre à jour
        </Button>
      </DialogActions>

      <Snackbar
        open={feedback.open}
        autoHideDuration={6000}
        onClose={() => setFeedback({...feedback, open: false})}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert 
          severity={feedback.severity}
          variant="filled"
          sx={{ 
            alignItems: "center",
            backgroundColor: isDarkMode ? (feedback.severity === "success" ? "#2e7d32" : "#d32f2f") : undefined
          }}
          iconMapping={{
            success: <CheckCircle size={24} />,
            error: <XCircle size={24} />
          }}
        >
          <Box>
            <Typography fontWeight={600}>
              {feedback.severity === "success" ? "Succès" : "Erreur"}
            </Typography>
            <Typography variant="body2">{feedback.message}</Typography>
          </Box>
        </Alert>
      </Snackbar>
    </Dialog>
  );
}