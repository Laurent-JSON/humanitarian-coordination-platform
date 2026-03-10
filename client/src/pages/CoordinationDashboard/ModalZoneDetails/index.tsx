import { useState, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
  Divider,
  Box,
  Typography,
  Avatar,
  Paper,
  Grid,
  Badge,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  useTheme,
  IconButton,
  Collapse,
  styled,
} from "@mui/material";
import {
  MapPin,
  Activity,
  Users,
  AlertTriangle,
  Info,
  Calendar,
  Shield,
  Lock,
  Unlock,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  HelpCircle,
  Clipboard,
  Globe,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  FileText
} from "lucide-react";
import LinearProgress from '@mui/material/LinearProgress';
import { useAppSelector } from "../../../redux";
import { Zone } from "../../../state/api";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import PerfectScrollbar from "react-perfect-scrollbar";
import "react-perfect-scrollbar/dist/css/styles.css";


interface ScrollAreaProps {
  fullScreen?: boolean;
  theme?: any;
}

const StyledScrollArea = styled(PerfectScrollbar)<ScrollAreaProps>(({ theme, fullScreen }) => ({
  maxHeight: fullScreen ? "calc(100vh - 120px)" : "calc(100vh - 300px)",
  height: fullScreen ? "calc(100vh - 120px)" : "calc(100vh - 300px)",
  paddingRight: "8px",
  "& .ps__rail-x": { display: "none" },
  "& .ps__rail-y": {
    backgroundColor: "transparent !important",
    width: "6px !important",
    opacity: "0.6 !important",
    margin: "4px 2px",
  },
  "& .ps__thumb-y": {
    backgroundColor: theme.palette.mode === "dark" ? "#555" : "#ccc",
    width: "4px !important",
    right: "1px !important",
  },
}));

const SectionCard = styled(Paper)(({ theme }) => ({
  borderRadius: "12px",
  overflow: "hidden",
  transition: "all 0.3s ease",
  backgroundColor:
    theme.palette.mode === "dark"
      ? "rgba(30, 30, 30, 0.7)"
      : "rgba(255, 255, 255, 0.9)",
  backdropFilter: "blur(8px)",
  border: `1px solid ${
    theme.palette.mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"
  }`,
  boxShadow: theme.shadows[theme.palette.mode === "dark" ? 1 : 2],
  "&:hover": {
    borderColor:
      theme.palette.mode === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)",
    boxShadow: theme.shadows[theme.palette.mode === "dark" ? 3 : 4],
  },
}));

const StatusBadge = styled(Badge)(({ theme }) => ({
  "& .MuiBadge-badge": {
    right: 6,
    bottom: 6,
    width: 18,
    height: 18,
    border: `2px solid ${
      theme.palette.mode === "dark" ? "#1f1f1f" : theme.palette.background.paper
    }`,
  },
}));

interface Props {
  open: boolean;
  onClose: () => void;
  zone: Zone;
}

const statusIcons = {
  planned: { 
    icon: <Clock size={18} />, 
    label: "Planifié" 
  },
  ongoing: { 
    icon: <TrendingUp size={18} />, 
    label: "En cours" 
  },
  completed: { 
    icon: <CheckCircle size={18} />, 
    label: "Terminé" 
  },
  under_review: { 
    icon: <HelpCircle size={18} />, 
    label: "En revue" 
  },
};

const priorityColors = {
  low: "rgba(56, 161, 105, 0.2)",
  medium: "rgba(245, 158, 11, 0.2)",
  high: "rgba(220, 38, 38, 0.2)",
  emergency: "rgba(220, 38, 38, 0.3)",
  critical: "rgba(220, 38, 38, 0.4)",
};

const priorityLabels = {
  low: "Faible",
  medium: "Moyenne", 
  high: "Élevée",
  emergency: "Urgence",
  critical: "Critique"
};

const securityLevels = {
  unknown: { label: "Inconnu", icon: <HelpCircle size={16} />, color: "rgba(156, 163, 175, 0.2)" },
  secure: { label: "Sécurisé", icon: <Unlock size={16} />, color: "rgba(16, 185, 129, 0.2)" },
  moderate: { label: "Modéré", icon: <Shield size={16} />, color: "rgba(234, 179, 8, 0.2)" },
  high_risk: { label: "Haut risque", icon: <AlertTriangle size={16} />, color: "rgba(239, 68, 68, 0.2)" },
  no_access: { label: "Accès impossible", icon: <Lock size={16} />, color: "rgba(220, 38, 38, 0.2)" },
};

const accessibilityLevels = {
  unknown: { label: "Inconnu", color: "rgba(156, 163, 175, 0.2)" },
  fully_accessible: { label: "Totalement accessible", color: "rgba(16, 185, 129, 0.2)" },
  partially_accessible: { label: "Partiellement accessible", color: "rgba(234, 179, 8, 0.2)" },
  inaccessible: { label: "Inaccessible", color: "rgba(239, 68, 68, 0.2)" },
};

const IndicatorVisualization = ({ indicators }: { indicators: Array<{
  id: number;
  name: string;
  value: number;
  unit?: string;
}> }) => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  return (
    <Box sx={{ 
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: 2,
      mt: 2
    }}>
      {indicators.map((indicator) => (
        <Paper key={indicator.id} sx={{ 
          p: 2, 
          borderRadius: 2,
          backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)'
        }}>
          <Typography variant="subtitle2" color="text.secondary">
            {indicator.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 500 }}>
              {indicator.value}
            </Typography>
            {indicator.unit && (
              <Typography variant="body2" color="text.secondary">
                {indicator.unit}
              </Typography>
            )}
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={Math.min(100, indicator.value)} 
            sx={{ 
              mt: 1,
              height: 6,
              borderRadius: 3
            }}
          />
        </Paper>
      ))}
    </Box>
  );
};

const AttachmentsGallery = ({ attachments }: { attachments: Array<{
  id: number;
  fileURL: string;
  fileName?: string;
}> }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const theme = useTheme();

  return (
    <>
      <Box sx={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
        gap: 1,
        mt: 2
      }}>
        {attachments.map((file) => (
          <Tooltip key={file.id} title={file.fileName || 'Document'}>
            <Paper 
              onClick={() => setPreviewUrl(file.fileURL)}
              sx={{ 
                p: 1, 
                borderRadius: 1,
                cursor: 'pointer',
                backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                '&:hover': { 
                  backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'
                }
              }}
            >
              <Box sx={{ 
                height: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {file.fileURL.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                  <img 
                    src={file.fileURL} 
                    alt={file.fileName || 'Preview'}
                    style={{ 
                      maxHeight: '100%', 
                      maxWidth: '100%',
                      borderRadius: theme.shape.borderRadius
                    }}
                  />
                ) : (
                  // <DescriptionIcon fontSize="large" />
                  <FileText size={24} />
                )}
              </Box>
              <Typography 
                variant="caption" 
                noWrap 
                sx={{ 
                  display: 'block', 
                  textAlign: 'center',
                  mt: 1
                }}
              >
                {file.fileName || 'Document'}
              </Typography>
            </Paper>
          </Tooltip>
        ))}
      </Box>

      {/* Preview Modal */}
      <Dialog 
        open={!!previewUrl} 
        onClose={() => setPreviewUrl(null)}
        maxWidth="md"
        fullWidth
      >
        {previewUrl && (
          <>
            <DialogTitle>
              {attachments.find(f => f.fileURL === previewUrl)?.fileName || 'Preview'}
            </DialogTitle>
            <DialogContent>
              {previewUrl.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  style={{ 
                    maxWidth: '100%',
                    borderRadius: theme.shape.borderRadius
                  }}
                />
              ) : (
                <iframe 
                  src={previewUrl}
                  style={{ 
                    width: '100%', 
                    height: '500px', 
                    border: 'none',
                    borderRadius: theme.shape.borderRadius
                  }}
                  title="Document preview"
                />
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setPreviewUrl(null)}>Fermer</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
};

export default function ModalZoneDetails({ open, onClose, zone }: Props) {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const theme = useTheme();
  const [expandedSections, setExpandedSections] = useState({
    basics: true,
    needs: true,
    interventions: true,
  });
  const [fullScreen, setFullScreen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedIntervention, setExpandedIntervention] = useState<number | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section as keyof typeof prev]
    }));
  };

  const statusColors = {
    planned: { light: '#0288d1', dark: '#4fc3f7' },
    ongoing: { light: '#ed6c02', dark: '#ffa726' },
    completed: { light: '#2e7d32', dark: '#66bb6a' },
    under_review: { light: '#9e9e9e', dark: '#e0e0e0' },
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={fullScreen}
      PaperProps={{
        className: isDarkMode 
          ? "bg-[#121212] text-gray-100" 
          : "bg-white text-gray-900",
        sx: {
          borderRadius: fullScreen ? 0 : "12px",
          overflow: "hidden",
          height: fullScreen ? "100vh" : "auto",
          maxHeight: fullScreen ? "none" : "calc(100vh - 64px)",
          backgroundImage: isDarkMode 
            ? "linear-gradient(rgba(18, 18, 18, 0.9), rgba(18, 18, 18, 0.9))"
            : "linear-gradient(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9))",
          backdropFilter: "blur(12px)",
          display: "flex",
          flexDirection: "column",
          border: isDarkMode ? "1px solid rgba(255,255,255,0.08)" : "none",
          boxShadow: isDarkMode 
            ? "0px 0px 20px rgba(0,0,0,0.7)" 
            : "0px 8px 24px rgba(0,0,0,0.15)",
        },
      }}
    >
      <DialogTitle className="flex items-center justify-between px-6 pt-6 pb-2">
        <Box className="flex items-center gap-3">
          <MapPin size={24} className="text-primary" />
          <Typography variant="h5" fontWeight="bold">
            {zone.name}
          </Typography>
          <Chip
            label={zone.type}
            sx={{
              backgroundColor: isDarkMode ? "rgba(79, 70, 229, 0.2)" : "rgba(99, 102, 241, 0.1)",
              color: isDarkMode ? "#a5b4fc" : "#4f46e5",
              textTransform: "capitalize",
            }}
          />
        </Box>
        <Box>
          <Tooltip title={fullScreen ? "Réduire" : "Plein écran"}>
            <IconButton onClick={() => setFullScreen(!fullScreen)} size="small">
              {fullScreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </IconButton>
          </Tooltip>
        </Box>
      </DialogTitle>

      <DialogContent 
        className="px-0"
        sx={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <StyledScrollArea 
          ref={scrollRef}
          fullScreen={fullScreen}
        >
          <Box className="px-6 pb-4 space-y-4" sx={{
            paddingTop: fullScreen ? 2 : 0, // Ajoute un peu d'espace en haut en mode plein écran
          }}>
            {/* Basics Section */}
            <SectionCard>
              <Box 
                className="flex items-center justify-between px-4 py-3 cursor-pointer"
                onClick={() => toggleSection("basics")}
              >
                <Typography variant="h6" fontWeight="bold">
                  Informations de base
                </Typography>
                {expandedSections.basics ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </Box>
              
              <Collapse in={expandedSections.basics}>
                <Divider className="dark:border-gray-700" />
                <Box className="p-4">
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Box className="p-3 rounded-lg" sx={{ backgroundColor: priorityColors[zone.priorityLevel] }}>
                        <Typography variant="subtitle2" className="opacity-80 mb-1">
                          Niveau de priorité
                        </Typography>
                        <Box className="flex items-center gap-2">
                          <AlertTriangle size={18} />
                          <Typography fontWeight="medium" className="capitalize">
                            {priorityLabels[zone.priorityLevel]}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box className="p-3 rounded-lg" sx={{ backgroundColor: securityLevels[zone.securityLevel].color }}>
                        <Typography variant="subtitle2" className="opacity-80 mb-1">
                          Sécurité
                        </Typography>
                        <Box className="flex items-center gap-2">
                          {securityLevels[zone.securityLevel].icon}
                          <Typography fontWeight="medium">
                            {securityLevels[zone.securityLevel].label}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box className="p-3 rounded-lg" sx={{ backgroundColor: accessibilityLevels[zone.accessibility].color }}>
                        <Typography variant="subtitle2" className="opacity-80 mb-1">
                          Accessibilité
                        </Typography>
                        <Box className="flex items-center gap-2">
                          <Globe size={18} />
                          <Typography fontWeight="medium">
                            {accessibilityLevels[zone.accessibility].label}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box className="p-3 rounded-lg" sx={{ backgroundColor: isDarkMode ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.1)" }}>
                        <Typography variant="subtitle2" className="opacity-80 mb-1">
                          Population affectée
                        </Typography>
                        <Box className="flex items-center gap-2">
                          <Users size={18} />
                          <Typography fontWeight="medium">
                            {zone.affectedPopulation || "Non spécifiée"}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid item xs={12}>
                      <Box className="p-3 rounded-lg" sx={{ backgroundColor: isDarkMode ? "rgba(156, 163, 175, 0.1)" : "rgba(156, 163, 175, 0.05)" }}>
                        <Typography variant="subtitle2" className="opacity-80 mb-1">
                          Dernière mise à jour
                        </Typography>
                        <Box className="flex items-center gap-2">
                          <Calendar size={18} />
                          <Typography fontWeight="medium">
                            {format(new Date(zone.updatedAt), "PPP", { locale: fr })}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Collapse>
            </SectionCard>

            {/* Needs Section */}
            {zone.mainNeeds?.length > 0 && (
              <SectionCard>
                <Box 
                  className="flex items-center justify-between px-4 py-3 cursor-pointer"
                  onClick={() => toggleSection("needs")}
                >
                  <Typography variant="h6" fontWeight="bold">
                    Besoins principaux ({zone.mainNeeds.length})
                  </Typography>
                  {expandedSections.needs ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </Box>
                
                <Collapse in={expandedSections.needs}>
                  <Divider className="dark:border-gray-700" />
                  <Box className="p-4">
                    <PerfectScrollbar style={{ 
                      maxHeight: '200px', 
                      paddingRight: '80px',
                      margin: '.5px 4px',
                    }}>
                      <Box className="flex flex-wrap gap-2">
                        {zone.mainNeeds.map((need, index) => (
                          <Chip
                            key={index}
                            label={need}
                            className="capitalize"
                            variant="outlined"
                            sx={{
                              backgroundColor: isDarkMode 
                                ? "rgba(255, 255, 255, 0.08)" 
                                : "rgba(0, 0, 0, 0.05)",
                            }}
                          />
                        ))}
                      </Box>
                    </PerfectScrollbar>
                  </Box>
                </Collapse>
              </SectionCard>
            )}

            {/* Interventions Section */}
            <SectionCard>
              <Box 
                className="flex items-center justify-between px-4 py-3 cursor-pointer"
                onClick={() => toggleSection("interventions")}
              >
                <Typography variant="h6" fontWeight="bold">
                  Interventions ({zone.interventions.length})
                </Typography>
                {expandedSections.interventions ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </Box>
              
              <Collapse in={expandedSections.interventions}>
                <Divider className="dark:border-gray-700" />
                <Box className="p-4">
                  {zone.interventions.length > 0 ? (
                    // <PerfectScrollbar style={{ maxHeight: '400px', paddingRight: '8px' }}>
                    <PerfectScrollbar style={{ paddingRight: '8px' }}>
                      <List className="space-y-3">
                        {zone.interventions.map((intervention) => (
                          <SectionCard key={intervention.id} elevation={0}>
                            <ListItem secondaryAction={
                              <IconButton 
                                edge="end"
                                onClick={() => setExpandedIntervention(expandedIntervention === intervention.id ? null : intervention.id)}
                              >
                                {expandedIntervention === intervention.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                              </IconButton>
                            }>
                              <ListItemIcon>
                                <StatusBadge
                                  overlap="circular"
                                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                  badgeContent={
                                    <Tooltip
                                      title={
                                        intervention.project?.organization?.name ||
                                        "Organisation inconnue"
                                      }
                                    >
                                      <Avatar
                                        sx={{
                                          width: 20,
                                          height: 20,
                                          border: `2px solid ${isDarkMode ? "#121212" : "#fff"}`,
                                          backgroundColor: isDarkMode 
                                            ? theme.palette.primary.dark 
                                            : theme.palette.primary.main,
                                          color: '#fff',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold'
                                        }}
                                      >
                                        {intervention.project?.organization?.name?.charAt(0)?.toUpperCase()}
                                      </Avatar>
                                    </Tooltip>
                                  }
                                >
                                  <Box
                                    className={`p-2 rounded-full flex items-center justify-center ${
                                      isDarkMode ? "bg-gray-800" : "bg-gray-100"
                                    }`}
                                    sx={{
                                      backgroundColor: isDarkMode 
                                        ? "rgba(255, 255, 255, 0.08)" 
                                        : "rgba(0, 0, 0, 0.05)",
                                    }}
                                  >
                                    {statusIcons[intervention.status].icon}
                                  </Box>
                                </StatusBadge>
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Box className="flex flex-wrap items-center gap-2">
                                    <Typography fontWeight="medium">
                                      {intervention.title}
                                    </Typography>
                                    <Chip
                                      label={statusIcons[intervention.status].label}
                                      size="small"
                                      sx={{
                                        backgroundColor: isDarkMode
                                          ? `${statusColors[intervention.status].dark}20` // 20 = 0.2 opacity
                                          : `${statusColors[intervention.status].light}15`,
                                        color: isDarkMode 
                                          ? statusColors[intervention.status].dark 
                                          : statusColors[intervention.status].light,
                                        fontWeight: 'medium'
                                      }}
                                    />
                                    {intervention.priorityLevel === "emergency" && (
                                      <Chip
                                        label="URGENCE"
                                        size="small"
                                        sx={{
                                          backgroundColor: isDarkMode 
                                            ? "rgba(255, 86, 48, 0.25)" 
                                            : "rgba(255, 86, 48, 0.15)",
                                          color: isDarkMode ? "#ff6b54" : "#d32f2f",
                                          fontWeight: 'bold'
                                        }}
                                      />
                                    )}
                                  </Box>
                                }
                                secondary={
                                  <>
                                    <Typography variant="body2" className="mt-1">
                                      {intervention.description}
                                    </Typography>
                                    <Box className="flex flex-wrap items-center gap-4 mt-2">
                                      <Typography variant="caption" className="flex items-center gap-1">
                                        <Calendar size={14} />
                                        <Box component="span" fontWeight="500">
                                          {format(new Date(intervention.startDate), "dd MMM yyyy")}
                                        </Box>
                                        <Box component="span" mx={0.5} sx={{ opacity: 0.5 }}>→</Box>
                                        <Box component="span" fontWeight="500">
                                          {format(new Date(intervention.endDate), "dd MMM yyyy")}
                                        </Box>
                                      </Typography>
                                      {intervention.project && (
                                        <Typography variant="caption" className="flex items-center gap-1">
                                          <Clipboard size={14} />
                                          {intervention.project.title}
                                        </Typography>
                                      )}
                                    </Box>
                                  </>
                                }
                              />
                            </ListItem>
                            <Collapse in={expandedIntervention === intervention.id}>
                              <Box sx={{ pl: 4, pr: 2, py: 2 }}>
                                {intervention.indicators?.length > 0 && (
                                  <>
                                    <Typography variant="subtitle2" gutterBottom>
                                      Indicateurs de performance
                                    </Typography>
                                    <IndicatorVisualization indicators={intervention.indicators} />
                                  </>
                                )}

                                {intervention.attachments?.length > 0 && (
                                  <>
                                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                                      Documents associés ({intervention.attachments.length})
                                    </Typography>
                                    <AttachmentsGallery attachments={intervention.attachments} />
                                  </>
                                )}
                              </Box>
                            </Collapse>
                          </SectionCard>
                        ))}
                      </List>
                    </PerfectScrollbar>
                  ) : (
                    <Box
                      className={`p-4 rounded-lg text-center ${
                        isDarkMode ? "bg-gray-800" : "bg-gray-50"
                      }`}
                    >
                      <Info size={24} className="mx-auto opacity-60" />
                      <Typography className="mt-2">
                        Aucune intervention enregistrée pour cette zone
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Collapse>
            </SectionCard>
          </Box>
        </StyledScrollArea>
      </DialogContent>

      <DialogActions className="px-6 py-4">
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            borderColor: isDarkMode ? "#555" : "#ccc",
            color: isDarkMode ? "#ccc" : "#333",
            "&:hover": {
              backgroundColor: isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
            },
          }}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
