import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  useTheme,
  Slide,
  IconButton,
  Grid,
  Paper,
  Snackbar,
  Alert,
  Tooltip,
} from "@mui/material";
import { TransitionProps } from "@mui/material/transitions";
import {
  UploadCloud,
  CheckCircle,
  XCircle,
  FileX,
  Download,
} from "lucide-react";
import { forwardRef, useRef, useState, useLayoutEffect, ReactElement, Ref } from "react";
import * as XLSX from "xlsx";
import { useZoneApi } from "../../../state/axiosApi";
import { Zone } from "../../../state/api";

const Transition = forwardRef(function Transition(
  props: TransitionProps & { children: ReactElement },
  ref: Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const headersHelpText: Record<string, string> = {
  name: "Nom de la zone (texte)",
  type: "Type de zone (ex: site, camp, community...)",
  priorityLevel: "Niveau de priorité (low, medium, high)",
  securityLevel: "Niveau de sécurité (unknown, secure, moderate, high_risk, no_access)",
  accessibility: "L'access humanitaire (unknown, fully_accessible, partially_accessible, inaccessible)",
  mainNeeds: "Principaux besoins (séparés par des virgules)",
  affectedPopulation: "Population affectée (nombre entier)",
};

function TruncatedCell({ value }: { value: string }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  useLayoutEffect(() => {
    const el = spanRef.current;
    if (el && el.offsetWidth < el.scrollWidth) {
      setShowTooltip(true);
    } else {
      setShowTooltip(false);
    }
  }, [value]);

  return (
    <Tooltip title={value || "—"} arrow placement="top" disableHoverListener={!showTooltip}>
      <span
        ref={spanRef}
        style={{
          display: "block",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {value || "—"}
      </span>
    </Tooltip>
  );
}

export default function ModalImportZones({ open, onClose, onSuccess }: Props) {
  const { importZonesFromExcel } = useZoneApi();
  const theme = useTheme();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[][]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    { row: number; col: string; message: string }[]
  >([]);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const expectedHeaders = [
    "name*",
    "type*",
    "priorityLevel",
    "securityLevel",
    "accessibility",
    "mainNeeds",
    "affectedPopulation",
  ];

  const validateData = (data: string[][]) => {
    const errors: { row: number; col: string; message: string }[] = [];

    if (!data.length) {
      errors.push({ row: 0, col: "", message: "Fichier vide ou non lisible." });
      return errors;
    }

    const headers = data[0];
    const lowerHeaders = headers.map(h => h.toLowerCase());

    const requiredColumns = ["name", "type"];
    const missingRequired = requiredColumns.filter((col) => !lowerHeaders.includes(col));

    if (missingRequired.length > 0) {
      errors.push({
        row: 0,
        col: missingRequired.join(", "),
        message: `Colonne(s) obligatoire(s) manquante(s) : ${missingRequired.join(", ")}`,
      });
      return errors;
    }

    const colIndexMap: Record<string, number> = {};
    headers.forEach((h, idx) => colIndexMap[h.toLowerCase()] = idx);

    const allowedValues = {
      type: ["site", "camp", "community"],
      prioritylevel: ["emergency", "critical", "high", "medium", "low"],
      securitylevel: ["unknown", "secure", "moderate", "high_risk", "no_access"],
      accessibility: ["unknown", "fully_accessible", "partially_accessible", "inaccessible"],
    };

    for (let i = 1; i < data.length; i++) {
      const row = data[i];

      requiredColumns.forEach((col) => {
        const idx = colIndexMap[col];
        const val = row[idx]?.trim();
        if (!val) {
          errors.push({
            row: i + 1,
            col,
            message: `La colonne obligatoire "${col}" est vide.`,
          });
        } else if (col === "type" && !allowedValues["type"].includes(val.toLowerCase())) {
          errors.push({
            row: i + 1,
            col,
            message: `Valeur invalide "${val}" pour "${col}". Valeurs attendues : ${allowedValues["type"].join(", ")}`,
          });
        }
      });

      ["prioritylevel", "securitylevel", "accessibility"].forEach((col) => {
        if (col in colIndexMap) {
          const idx = colIndexMap[col];
          const val = row[idx]?.trim();
          // if (val && !allowedValues[col].includes(val.toLowerCase())) {
          
          if (val && !(allowedValues as any)[col]?.includes(val.toLowerCase())) {  
            errors.push({
              row: i + 1,
              col,
              message: `Valeur invalide "${val}" dans ${col}.`,
            });
          }
        }
      });

      if ("mainneeds" in colIndexMap) {
        const idx = colIndexMap["mainneeds"];
        const val = row[idx]?.trim();
        if (val) {
          try {
            const list = val.split(",").map((item) => item.trim()).filter(Boolean);
            if (!Array.isArray(list) || list.some((item) => typeof item !== "string")) {
              throw new Error();
            }
          } catch {
            errors.push({
              row: i + 1,
              col: "mainNeeds",
              message: `Format invalide. Doit être une liste de mots séparés par des virgules.`,
            });
          }
        }
      }

      if ("affectedpopulation" in colIndexMap) {
        const idx = colIndexMap["affectedpopulation"];
        const val = row[idx]?.trim();
        if (val) {
          const num = Number(val);
          if (!Number.isInteger(num) || num < 0) {
            errors.push({
              row: i + 1,
              col: "affectedPopulation",
              message: `Doit être un entier positif ou vide.`,
            });
          }
        }
      }
    }

    return errors;
  };

  const handleFileSelect = (f: File) => {
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as string[][];
      setPreview(rows.slice(0, 5));
      const errors = validateData(rows);
      setValidationErrors(errors);
    };
    reader.readAsArrayBuffer(f);
  };

  const handleImport = async () => {
    if (!file) return;
    setIsSubmitting(true);
    try {
      const result = await importZonesFromExcel(file) as {
        message: string;
        zones: Zone[];
        createdCount: number;
        skippedRows: { row: number; reason: string }[];       
      };

      let detailsMessage = '';
      if (result.skippedRows?.length > 0) {
        const duplicateMessages = result.skippedRows
          .filter(skip => skip.reason.includes('existe déjà'))
          .map(skip => `- Ligne ${skip.row}: ${skip.reason}`)
          .join('\n');

        const otherSkips = result.skippedRows
          .filter(skip => !skip.reason.includes('existe déjà'))
          .length;

        if (duplicateMessages) {
          detailsMessage += `\n\nDoublons détectés:\n${duplicateMessages}`;
        }
        if (otherSkips > 0) {
          detailsMessage += `\n\n${otherSkips} autre(s) ligne(s) ignorée(s) pour format invalide`;
        }
      }

      const mainMessage = result.createdCount > 0
        ? `Succès: ${result.createdCount} zone(s) créée(s)${detailsMessage}`
        : `Aucune zone créée${detailsMessage}`;

      setSnackbar({ 
        open: true, 
        message: mainMessage, 
        severity: (result.createdCount > 0 ? "success" : "warning") as "success" | "error" 
      });

      if (result.createdCount > 0) {
        onSuccess?.();
        setTimeout(() => onClose(), 3000);
      }

    } catch (error: any) {
      let errorMessage = "Erreur lors de l'importation";
      
      if (error.response?.data) {
        if (error.response.data.duplicates) {
          errorMessage = "Doublons détectés:\n" + 
            error.response.data.duplicates.map((d: any) => 
              `- ${d.name} (${d.type}): lignes ${d.rows.join(', ')}`
            ).join('\n');
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      }

      setSnackbar({ 
        open: true, 
        message: errorMessage, 
        severity: "error" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={Transition}
      PaperProps={{ sx: { height: "85vh", borderRadius: 4 } }}
    >
      <Box px={5} pt={4}>
        <Box display="flex" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={2}>
            <UploadCloud size={26} />
            <Typography variant="h6" fontWeight={600}>
              Importer des zones (.xlsx)
            </Typography>
          </Box>
          <IconButton onClick={onClose}><XCircle size={20} /></IconButton>
        </Box>
      </Box>

      <DialogContent sx={{ px: 5, pt: 3, pb: 0 }}>
        {!file && !preview.length && (
          <Paper
            sx={{
              mb: 3,
              p: 2,
              backgroundColor: theme.palette.mode === "dark" ? "#1e1e1e" : "#f4f6f8",
            }}
          >
            <Typography variant="subtitle2" mb={1}>📄 Exemple de format attendu :</Typography>
            <Grid container>
              {expectedHeaders.map((header, i) => (
                <Grid
                  item
                  xs={12 / expectedHeaders.length}
                  key={i}
                  sx={{
                    px: 1,
                    py: 1,
                    fontWeight: 600,
                    textAlign: "center",
                    backgroundColor: theme.palette.mode === "dark" ? "#2c2c2c" : "#e0e0e0",
                    color: theme.palette.text.primary,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <Tooltip title={<>
                    <strong>{header}</strong><br />
                    {headersHelpText[header]}
                  </>} arrow placement="top">
                    <span>{header}</span>
                  </Tooltip>
                </Grid>
              ))}
            </Grid>
            <Grid container>
              {["Ituri Camp", "Camp", "medium", "high", "accessible", "NFI, Abris", "5000"].map((val, i) => (
                <Grid
                  item
                  xs={12 / expectedHeaders.length}
                  key={i}
                  sx={{
                    px: 1,
                    py: 1,
                    fontStyle: "italic",
                    textAlign: "center",
                    color: theme.palette.text.primary,
                  }}
                >
                  <TruncatedCell value={val} />
                </Grid>
              ))}
            </Grid>
          </Paper>
        )}

        {validationErrors.length > 0 && (
          <Alert severity="error" variant="outlined" sx={{ mb: 2 }}>
            {validationErrors.length} erreur(s) détectée(s) :
            <ul style={{ margin: "8px 0 0 16px" }}>
              {validationErrors.map((e, i) => (
                <li key={i}>
                  Ligne {e.row}, colonne <strong>{e.col}</strong> : {e.message}
                </li>
              ))}
            </ul>
          </Alert>
        )}

        {preview.length > 0 && (
          <Box sx={{ maxHeight: "200px", overflow: "auto", mb: 2 }}>
            <Paper sx={{ minWidth: 600 }}>
              <Grid container>
                {preview[0].map((col, idx) => (
                  <Grid
                    key={idx}
                    item
                    xs={12 / preview[0].length}
                    sx={{
                      px: 1,
                      py: 1,
                      backgroundColor: theme.palette.mode === "dark" ? "#2c2c2c" : "#e0e0e0",
                      textAlign: "center",
                      fontWeight: 600,
                      color: theme.palette.text.primary,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <Tooltip title={col} arrow placement="top">
                      <span>{col}</span>
                    </Tooltip>
                  </Grid>
                ))}
              </Grid>
              {preview.slice(1).map((row, i) => (
                <Grid container key={i}>
                  {row.map((val, j) => (
                    <Grid
                      key={j}
                      item
                      xs={12 / preview[0].length}
                      sx={{
                        px: 1,
                        py: 1,
                        textAlign: "center",
                        fontStyle: "italic",
                        color: theme.palette.text.primary,
                      }}
                    >
                      <TruncatedCell value={val} />
                    </Grid>
                  ))}
                </Grid>
              ))}
            </Paper>
          </Box>
        )}

        <Box
          p={4}
          borderRadius={2}
          border="2px dashed"
          borderColor={theme.palette.divider}
          textAlign="center"
          onClick={() => fileInputRef.current?.click()}
          sx={{
            cursor: "pointer",
            bgcolor: theme.palette.mode === "dark" ? theme.palette.background.paper : "#fafafa",
          }}
        >
          <Typography variant="subtitle2" color={theme.palette.text.primary}>
            {file ? file.name : "Cliquez ici ou glissez un fichier Excel à importer"}
          </Typography>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept=".xlsx, .xls"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileSelect(f);
            }}
          />
        </Box>

        <Button
          variant="text"
          startIcon={<Download size={18} />}
          sx={{ mt: 2, textTransform: "none", color: theme.palette.primary.main }}
          onClick={() => {
            const example = [expectedHeaders, ["Ituri Camp", "IDP", "medium", "high", "accessible", "water,food", 5000]];
            const ws = XLSX.utils.aoa_to_sheet(example);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Zones");
            XLSX.writeFile(wb, "exemple_zones.xlsx");
          }}
        >
          Télécharger un exemple de fichier
        </Button>
      </DialogContent>

      <DialogActions sx={{ px: 5, py: 3 }}>
        <Button onClick={onClose} variant="outlined" startIcon={<FileX size={18} />}>
          Annuler
        </Button>
        <Button
          onClick={handleImport}
          variant="contained"
          disabled={!file || validationErrors.length > 0}
          startIcon={isSubmitting ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : <CheckCircle size={18} />}
        >
          Importer
        </Button>
      </DialogActions>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert 
          severity={snackbar.severity} 
          variant="filled"
          sx={{ alignItems: 'center' }}
          iconMapping={{
            success: <CheckCircle size={24} />,
            error: <XCircle size={24} />
          }}
        >
          <Box>
            <Typography fontWeight={600}>
              {snackbar.severity === "success" ? "Succès" : "Erreur"}
            </Typography>
            <Typography variant="body2">{snackbar.message}</Typography>
          </Box>
        </Alert>
      </Snackbar>
    </Dialog>
  );
}

