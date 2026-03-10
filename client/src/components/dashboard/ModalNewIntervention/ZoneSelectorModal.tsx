import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Divider,
  Button,
  Chip,
  CircularProgress,
} from "@mui/material";
import {
  Search,
  MapPin,
  CheckCircle,
  XCircle,
  ChevronRight,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "../../../redux";
import { ZONE_TYPES } from "./data";
import { useZoneApi } from "../../../state/axiosApi";
import { Zone } from "../../../state/api";
import { env } from "../../../env";

export default function ZoneSelectorModal({
  open,
  onClose,
  onSelect,
  initialZone,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (zone: { id: number; name: string }) => void;
  initialZone?: { id: number; name: string };
}) {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const { getZones } = useZoneApi();
  const [zoneType, setZoneType] = useState<"site" | "camp" | "community">("site");
  const [search, setSearch] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirmedSelection, setConfirmedSelection] = useState<{ id: number; name: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchZones = async () => {
      try {
        setLoading(true);
        const data = await getZones(zoneType, { signal: controller.signal });
        setZones(data);
        
        // Si nous avons une sélection confirmée, vérifions qu'elle existe toujours
        if (confirmedSelection && !data.some(z => z.id === confirmedSelection.id)) {
          setConfirmedSelection(null);
        }
      } catch (error: any) {
        if (error.name !== "CanceledError") {
          console.error("Erreur lors du chargement des zones :", error);
        }
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchZones();
    }

    return () => controller.abort();
  }, [zoneType, open]);

  useEffect(() => {
    if (open) {
      setZoneType("site");
      setSearch("");
      
      // Priorité à la sélection confirmée si elle existe
      if (confirmedSelection) {
        setSelectedZoneId(confirmedSelection.id);
      } else {
        setSelectedZoneId(initialZone?.id ?? null);
      }
    }
  }, [open, initialZone, confirmedSelection]);

  const filteredZones = useMemo(() => {
    return zones.filter((z) =>
      z.name.toLowerCase().includes(search.trim().toLowerCase())
    );
  }, [zones, search]);

  const handleContinue = () => {
    if (selectedZoneId !== null) {
      const zone = zones.find((z) => z.id === selectedZoneId);
      if (zone) {
        const selection = { id: zone.id, name: zone.name };
        setConfirmedSelection(selection); // Garder en mémoire la sélection confirmée
        onSelect(selection);
        onClose();
      }
    }
  };

  const handleZoneClick = (zoneId: number) => {
    setSelectedZoneId(zoneId);
    // Confirmer immédiatement la sélection sans attendre le bouton "Continuer"
    const zone = zones.find(z => z.id === zoneId);
    if (zone) {
      const selection = { id: zone.id, name: zone.name };
      setConfirmedSelection(selection);
      onSelect(selection);
      onClose();
    }
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: { bg: "bg-red-500/10", text: "text-red-500" },
      high: { bg: "bg-orange-500/10", text: "text-orange-500" },
      medium: { bg: "bg-yellow-500/10", text: "text-yellow-500" },
      low: { bg: "bg-green-500/10", text: "text-green-500" },
    };
    return colors[priority as keyof typeof colors] || 
      { bg: isDarkMode ? "bg-gray-800" : "bg-gray-100", text: isDarkMode ? "text-gray-400" : "text-gray-600" };
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        // Réinitialiser seulement si l'utilisateur annule explicitement
        if (!confirmedSelection) {
          setSelectedZoneId(null);
        }
        onClose();
      }}
      fullWidth
      maxWidth="md"
      sx={{
        '& .MuiBackdrop-root': {
          backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.5)',
        },
        '& .MuiDialog-paper': {
          overflow: 'visible',
        },
      }}
      PaperProps={{
        sx: {
          background: isDarkMode ? "#111111" : "#ffffff",
          borderRadius: "16px",
          boxShadow: isDarkMode 
            ? "0px 8px 24px rgba(0, 0, 0, 0.5)"
            : "0px 8px 24px rgba(0, 0, 0, 0.1)",
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <DialogTitle
        sx={{
          background: isDarkMode ? "#111111" : "#ffffff",
          padding: "24px 24px 16px",
          boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.05)",
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/10">
            <MapPin size={20} className="text-blue-500" />
          </div>
          <div>
            <Typography 
              variant="h6" 
              className="font-bold"
              sx={{ color: isDarkMode ? "#ffffff" : "#111827" }}
            >
              Sélectionner une zone d'intervention
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ color: isDarkMode ? "#a1a1aa" : "#6b7280" }}
            >
              Choisissez parmi les zones disponibles
            </Typography>
          </div>
        </div>
      </DialogTitle>

      <Divider 
        sx={{ 
          borderColor: isDarkMode ? "#1f1f1f" : "#e5e7eb",
          my: 2,
        }} 
      />

      <DialogContent
        sx={{
          background: isDarkMode ? "#111111" : "#ffffff",
          paddingTop: '0',
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <div 
          className="space-y-4 mb-6"
          style={{
            position: 'sticky',
            top: 0,
            background: isDarkMode ? '#111111' : '#ffffff',
            zIndex: 1,
            paddingTop: '8px',          
            paddingBottom: '16px',
          }}
        >
          <div className="flex gap-4">
            <TextField
              select
              label="Type de zone"
              value={zoneType}
              onChange={(e) => {
                const value = e.target.value;
                if (value === "site" || value === "camp" || value === "community") {
                  setZoneType(value);
                }
              }}
              fullWidth
              size="small"
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: isDarkMode ? '#ffffff' : '#111827',
                  backgroundColor: isDarkMode ? '#1e1e1e' : '#f9fafb',
                  borderRadius: '8px',
                  boxShadow: isDarkMode 
                    ? '0px 2px 4px rgba(0, 0, 0, 0.3)'
                    : '0px 2px 4px rgba(0, 0, 0, 0.05)',
                  '& fieldset': {
                    border: 'none',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: isDarkMode ? '#a1a1aa' : '#6b7280',
                },
              }}
              InputLabelProps={{
                shrink: true,
              }}
              SelectProps={{
                MenuProps: {
                  PaperProps: {
                    sx: {
                      background: isDarkMode ? '#1e1e1e' : '#ffffff',
                      boxShadow: isDarkMode 
                        ? '0px 4px 12px rgba(0, 0, 0, 0.4)'
                        : '0px 4px 12px rgba(0, 0, 0, 0.1)',
                      '& .MuiMenuItem-root': {
                        color: isDarkMode ? '#ffffff' : '#111827',
                        '&:hover': {
                          backgroundColor: isDarkMode ? '#333333' : '#f3f4f6',
                        },
                      },
                    },
                  },
                },
              }}
            >
              {ZONE_TYPES.map((type) => (
                <MenuItem
                  key={type}
                  value={type}
                  sx={{
                    color: isDarkMode ? '#ffffff' : '#111827',
                  }}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Rechercher"
              placeholder="Tapez un nom..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
              size="small"
              InputProps={{
                startAdornment: (
                  <Search
                    size={18}
                    className={isDarkMode ? "text-gray-400" : "text-gray-500"}
                  />
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: isDarkMode ? '#ffffff' : '#111827',
                  backgroundColor: isDarkMode ? '#1e1e1e' : '#f9fafb',
                  borderRadius: '8px',
                  boxShadow: isDarkMode 
                    ? '0px 2px 4px rgba(0, 0, 0, 0.3)'
                    : '0px 2px 4px rgba(0, 0, 0, 0.05)',
                  '& fieldset': {
                    border: 'none',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: isDarkMode ? '#a1a1aa' : '#6b7280',
                },
              }}
              InputLabelProps={{
                shrink: true,
              }}
            />
          </div>
        </div>

        {/* Zones filtrées */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full flex justify-center items-center h-64">
              <CircularProgress 
                size={60} 
                sx={{ color: '#3b82f6' }}
              />
            </div>
          ) : (
            filteredZones.map((zone) => {
              const priority = getPriorityColor(zone.priorityLevel);
              return (
                <Card
                  key={zone.id}
                  onClick={() => handleZoneClick(zone.id)}
                  sx={{
                    background: isDarkMode ? "#1e1e1e" : "#ffffff",
                    borderRadius: "12px",
                    boxShadow: isDarkMode
                      ? selectedZoneId === zone.id
                        ? "0 0 0 2px #3b82f6, 0px 4px 12px rgba(0, 0, 0, 0.3)"
                        : "0px 4px 12px rgba(0, 0, 0, 0.3)"
                      : selectedZoneId === zone.id
                      ? "0 0 0 2px #3b82f6, 0px 4px 12px rgba(0, 0, 0, 0.1)"
                      : "0px 4px 12px rgba(0, 0, 0, 0.1)",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: isDarkMode
                        ? "0px 6px 16px rgba(0, 0, 0, 0.4)"
                        : "0px 6px 16px rgba(0, 0, 0, 0.15)",
                    },
                  }}
                  className="cursor-pointer overflow-hidden"
                >
                  <div className="relative h-32 overflow-hidden">
                    <CardMedia
                      component="img"
                      // image={'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'}
                      image={`${env.API_BASE_URL}${zone.imageUrl}`}
                      // http://localhost:8000
                      alt={zone.name}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <Typography
                        variant="h6"
                        className="font-bold text-white"
                      >
                        {zone.name}
                      </Typography>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center">
                      <Chip
                        label={zone.type}
                        size="small"
                        sx={{
                          backgroundColor: isDarkMode ? "#333333" : "#f3f4f6",
                          color: isDarkMode ? "#ffffff" : "#111827",
                          textTransform: "capitalize",
                          boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.1)",
                        }}
                      />
                      <div className={`px-2 py-1 rounded-full ${priority.bg}`}>
                        <Typography
                          variant="caption"
                          className={`font-medium ${priority.text}`}
                        >
                          {zone.priorityLevel}
                        </Typography>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <ChevronRight 
                        size={20} 
                        className={selectedZoneId === zone.id ? "text-blue-500" : isDarkMode ? "text-gray-400" : "text-gray-500"} 
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </section>
      </DialogContent>

      <Divider 
        sx={{ 
          borderColor: isDarkMode ? "#1f1f1f" : "#e5e7eb",
          my: 2,
        }} 
      />

      <DialogActions
        sx={{
          background: isDarkMode ? "#111111" : "#ffffff",
          padding: "16px 24px",
          boxShadow: "0px -2px 4px rgba(0, 0, 0, 0.05)",
        }}
      >
        <Button
          onClick={() => {
            setSelectedZoneId(null);
            onClose();
          }}
          variant="outlined"
          startIcon={<XCircle size={18} />}
          sx={{
            color: isDarkMode ? "#ffffff" : "#111827",
            backgroundColor: isDarkMode ? "#1e1e1e" : "#f9fafb",
            borderRadius: "8px",
            padding: "8px 16px",
            boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
            "&:hover": {
              backgroundColor: isDarkMode ? "#333333" : "#f3f4f6",
            },
          }}
        >
          Annuler
        </Button>
        
        {/* <Button
          onClick={handleContinue}
          variant="contained"
          startIcon={<CheckCircle size={18} />}
          disabled={selectedZoneId === null}
          sx={{
            background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
            color: "#ffffff",
            borderRadius: "8px",
            padding: "8px 16px",
            boxShadow: "0px 4px 6px rgba(59, 130, 246, 0.3)",
            "&:hover": {
              background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
              boxShadow: "0px 6px 8px rgba(59, 130, 246, 0.4)",
            },
            "&.Mui-disabled": {
              background: isDarkMode ? "#333333" : "#e5e7eb",
              color: isDarkMode ? "#a1a1aa" : "#9ca3af",
              boxShadow: 'none',
            },
          }}
        >
          Confirmer
        </Button> */}
      </DialogActions>
    </Dialog>
  );
}


// import {
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   TextField,
//   MenuItem,
//   Card,
//   CardMedia,
//   CardContent,
//   Typography,
//   Divider,
//   Button,
//   Chip,
//   CircularProgress,
// } from "@mui/material";
// import {
//   Search,
//   MapPin,
//   CheckCircle,
//   XCircle,
//   ChevronRight,
// } from "lucide-react";
// import { useEffect, useMemo, useState } from "react";
// import { useAppSelector } from "../../../redux";
// import { ZONE_TYPES } from "./data";
// import { useZoneApi } from "../../../state/axiosApi";
// import { Zone } from "../../../state/api";

// export default function ZoneSelectorModal({
//   open,
//   onClose,
//   onSelect,
//   initialZone,
// }: {
//   open: boolean;
//   onClose: () => void;
//   onSelect: (zone: { id: number; name: string }) => void;
//   initialZone?: { id: number; name: string };
// }) {
//   const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
//   const { getZones } = useZoneApi();
//   const [zoneType, setZoneType] = useState<"site" | "camp" | "community">("site");
//   const [search, setSearch] = useState("");
//   const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null);
//   const [zones, setZones] = useState<Zone[]>([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const controller = new AbortController();

//     const fetchZones = async () => {
//       try {
//         setLoading(true);
//         const data = await getZones(zoneType, { signal: controller.signal });
//         setZones(data);
//       } catch (error: any) {
//         if (error.name !== "CanceledError") {
//           console.error("Erreur lors du chargement des zones :", error);
//         }
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (open) {
//       fetchZones();
//     }

//     return () => controller.abort();
//   }, [zoneType, open]);

//   useEffect(() => {
//     if (open) {
//       setZoneType("site");
//       setSearch("");
//       setSelectedZoneId(initialZone?.id ?? null);
//     }
//   }, [open, initialZone]);

//   const filteredZones = useMemo(() => {
//     return zones.filter((z) =>
//       z.name.toLowerCase().includes(search.trim().toLowerCase())
//     );
//   }, [zones, search]);

//   const handleContinue = () => {
//     const zone = zones.find((z) => z.id === selectedZoneId);
//     if (zone) onSelect({ id: zone.id, name: zone.name });
//     onClose();
//   };

//   const getPriorityColor = (priority: string) => {
//     const colors = {
//       critical: { bg: "bg-red-500/10", text: "text-red-500" },
//       high: { bg: "bg-orange-500/10", text: "text-orange-500" },
//       medium: { bg: "bg-yellow-500/10", text: "text-yellow-500" },
//       low: { bg: "bg-green-500/10", text: "text-green-500" },
//     };
//     return colors[priority as keyof typeof colors] || 
//       { bg: isDarkMode ? "bg-gray-800" : "bg-gray-100", text: isDarkMode ? "text-gray-400" : "text-gray-600" };
//   };

//   return (
//     <Dialog
//       open={open}
//       onClose={onClose}
//       fullWidth
//       maxWidth="md"
//       sx={{
//         '& .MuiBackdrop-root': {
//           backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.5)',
//         },
//         '& .MuiDialog-paper': {
//           overflow: 'visible',
//         },
//       }}
//       PaperProps={{
//         sx: {
//           background: isDarkMode ? "#111111" : "#ffffff",
//           borderRadius: "16px",
//           boxShadow: isDarkMode 
//             ? "0px 8px 24px rgba(0, 0, 0, 0.5)"
//             : "0px 8px 24px rgba(0, 0, 0, 0.1)",
//           minHeight: "60vh",
//           display: "flex",
//           flexDirection: "column",
//         },
//       }}
//     >
//       <DialogTitle
//         sx={{
//           background: isDarkMode ? "#111111" : "#ffffff",
//           padding: "24px 24px 16px",
//           boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.05)",
//           position: 'relative',
//           zIndex: 1,
//         }}
//       >
//         <div className="flex items-center gap-3">
//           <div className="p-2 rounded-lg bg-blue-500/10">
//             <MapPin size={20} className="text-blue-500" />
//           </div>
//           <div>
//             <Typography 
//               variant="h6" 
//               className="font-bold"
//               sx={{ color: isDarkMode ? "#ffffff" : "#111827" }}
//             >
//               Sélectionner une zone d'intervention
//             </Typography>
//             <Typography 
//               variant="body2" 
//               sx={{ color: isDarkMode ? "#a1a1aa" : "#6b7280" }}
//             >
//               Choisissez parmi les zones disponibles
//             </Typography>
//           </div>
//         </div>
//       </DialogTitle>

//       <Divider 
//         sx={{ 
//           borderColor: isDarkMode ? "#1f1f1f" : "#e5e7eb",
//           my: 2,
//         }} 
//       />

//       <DialogContent
//         sx={{
//           background: isDarkMode ? "#111111" : "#ffffff",
//           paddingTop: '0',
//           flex: 1,
//           overflowY: 'auto',
//           overflowX: 'hidden',
//         }}
//       >
//         <div 
//           className="space-y-4 mb-6"
//           style={{
//             position: 'sticky',
//             top: 0,
//             background: isDarkMode ? '#111111' : '#ffffff',
//             zIndex: 1,
//             paddingTop: '8px',          
//             paddingBottom: '16px',
//           }}
//         >
//           <div className="flex gap-4">
//             <TextField
//               select
//               label="Type de zone"
//               value={zoneType}
//               onChange={(e) => {
//                 const value = e.target.value;
//                 if (value === "site" || value === "camp" || value === "community") {
//                   setZoneType(value);
//                 }
//               }}
//               fullWidth
//               size="small"
//               variant="outlined"
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   color: isDarkMode ? '#ffffff' : '#111827',
//                   backgroundColor: isDarkMode ? '#1e1e1e' : '#f9fafb',
//                   borderRadius: '8px',
//                   boxShadow: isDarkMode 
//                     ? '0px 2px 4px rgba(0, 0, 0, 0.3)'
//                     : '0px 2px 4px rgba(0, 0, 0, 0.05)',
//                   '& fieldset': {
//                     border: 'none',
//                   },
//                 },
//                 '& .MuiInputLabel-root': {
//                   color: isDarkMode ? '#a1a1aa' : '#6b7280',
//                 },
//               }}
//               InputLabelProps={{
//                 shrink: true,
//               }}
//               SelectProps={{
//                 MenuProps: {
//                   PaperProps: {
//                     sx: {
//                       background: isDarkMode ? '#1e1e1e' : '#ffffff',
//                       boxShadow: isDarkMode 
//                         ? '0px 4px 12px rgba(0, 0, 0, 0.4)'
//                         : '0px 4px 12px rgba(0, 0, 0, 0.1)',
//                       '& .MuiMenuItem-root': {
//                         color: isDarkMode ? '#ffffff' : '#111827',
//                         '&:hover': {
//                           backgroundColor: isDarkMode ? '#333333' : '#f3f4f6',
//                         },
//                       },
//                     },
//                   },
//                 },
//               }}
//             >
//               {ZONE_TYPES.map((type) => (
//                 <MenuItem
//                   key={type}
//                   value={type}
//                   sx={{
//                     color: isDarkMode ? '#ffffff' : '#111827',
//                   }}
//                 >
//                   {type.charAt(0).toUpperCase() + type.slice(1)}
//                 </MenuItem>
//               ))}
//             </TextField>

//             <TextField
//               label="Rechercher"
//               placeholder="Tapez un nom..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               fullWidth
//               size="small"
//               InputProps={{
//                 startAdornment: (
//                   <Search
//                     size={18}
//                     className={isDarkMode ? "text-gray-400" : "text-gray-500"}
//                   />
//                 ),
//               }}
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   color: isDarkMode ? '#ffffff' : '#111827',
//                   backgroundColor: isDarkMode ? '#1e1e1e' : '#f9fafb',
//                   borderRadius: '8px',
//                   boxShadow: isDarkMode 
//                     ? '0px 2px 4px rgba(0, 0, 0, 0.3)'
//                     : '0px 2px 4px rgba(0, 0, 0, 0.05)',
//                   '& fieldset': {
//                     border: 'none',
//                   },
//                 },
//                 '& .MuiInputLabel-root': {
//                   color: isDarkMode ? '#a1a1aa' : '#6b7280',
//                 },
//               }}
//               InputLabelProps={{
//                 shrink: true,
//               }}
//             />
//           </div>
//         </div>

//         {/* Zones filtrées */}
//         <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//           {loading ? (
//             <div className="col-span-full flex justify-center items-center h-64">
//               <CircularProgress 
//                 size={60} 
//                 sx={{ color: '#3b82f6' }}
//               />
//             </div>
//           ) : (
//             filteredZones.map((zone) => {
//               const priority = getPriorityColor(zone.priorityLevel);
//               return (
//                 <Card
//                   key={zone.id}
//                   onClick={() => setSelectedZoneId(zone.id)}
//                   sx={{
//                     background: isDarkMode ? "#1e1e1e" : "#ffffff",
//                     borderRadius: "12px",
//                     boxShadow: isDarkMode
//                       ? selectedZoneId === zone.id
//                         ? "0 0 0 2px #3b82f6, 0px 4px 12px rgba(0, 0, 0, 0.3)"
//                         : "0px 4px 12px rgba(0, 0, 0, 0.3)"
//                       : selectedZoneId === zone.id
//                       ? "0 0 0 2px #3b82f6, 0px 4px 12px rgba(0, 0, 0, 0.1)"
//                       : "0px 4px 12px rgba(0, 0, 0, 0.1)",
//                     transition: "all 0.2s ease",
//                     "&:hover": {
//                       transform: "translateY(-2px)",
//                       boxShadow: isDarkMode
//                         ? "0px 6px 16px rgba(0, 0, 0, 0.4)"
//                         : "0px 6px 16px rgba(0, 0, 0, 0.15)",
//                     },
//                   }}
//                   className="cursor-pointer overflow-hidden"
//                 >
//                   <div className="relative h-32 overflow-hidden">
//                     <CardMedia
//                       component="img"
//                       image={'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'}
//                       alt={zone.name}
//                       className="absolute inset-0 w-full h-full object-cover"
//                     />
//                     <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
//                     <div className="absolute bottom-3 left-3">
//                       <Typography
//                         variant="h6"
//                         className="font-bold text-white"
//                       >
//                         {zone.name}
//                       </Typography>
//                     </div>
//                   </div>
//                   <CardContent className="p-4">
//                     <div className="flex justify-between items-center">
//                       <Chip
//                         label={zone.type}
//                         size="small"
//                         sx={{
//                           backgroundColor: isDarkMode ? "#333333" : "#f3f4f6",
//                           color: isDarkMode ? "#ffffff" : "#111827",
//                           textTransform: "capitalize",
//                           boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.1)",
//                         }}
//                       />
//                       <div className={`px-2 py-1 rounded-full ${priority.bg}`}>
//                         <Typography
//                           variant="caption"
//                           className={`font-medium ${priority.text}`}
//                         >
//                           {zone.priorityLevel}
//                         </Typography>
//                       </div>
//                     </div>
//                     <div className="mt-3 flex justify-end">
//                       <ChevronRight 
//                         size={20} 
//                         className={selectedZoneId === zone.id ? "text-blue-500" : isDarkMode ? "text-gray-400" : "text-gray-500"} 
//                       />
//                     </div>
//                   </CardContent>
//                 </Card>
//               );
//             })
//           )}
//         </section>
//       </DialogContent>

//       <Divider 
//         sx={{ 
//           borderColor: isDarkMode ? "#1f1f1f" : "#e5e7eb",
//           my: 2,
//         }} 
//       />

//       <DialogActions
//         sx={{
//           background: isDarkMode ? "#111111" : "#ffffff",
//           padding: "16px 24px",
//           boxShadow: "0px -2px 4px rgba(0, 0, 0, 0.05)",
//         }}
//       >
//         <Button
//           onClick={onClose}
//           variant="outlined"
//           startIcon={<XCircle size={18} />}
//           sx={{
//             color: isDarkMode ? "#ffffff" : "#111827",
//             backgroundColor: isDarkMode ? "#1e1e1e" : "#f9fafb",
//             borderRadius: "8px",
//             padding: "8px 16px",
//             boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
//             "&:hover": {
//               backgroundColor: isDarkMode ? "#333333" : "#f3f4f6",
//             },
//           }}
//         >
//           Retour
//         </Button>
//         <Button
//           onClick={handleContinue}
//           variant="contained"
//           startIcon={<CheckCircle size={18} />}
//           disabled={selectedZoneId === null}
//           sx={{
//             background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
//             color: "#ffffff",
//             borderRadius: "8px",
//             padding: "8px 16px",
//             boxShadow: "0px 4px 6px rgba(59, 130, 246, 0.3)",
//             "&:hover": {
//               background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
//               boxShadow: "0px 6px 8px rgba(59, 130, 246, 0.4)",
//             },
//             "&.Mui-disabled": {
//               background: isDarkMode ? "#333333" : "#e5e7eb",
//               color: isDarkMode ? "#a1a1aa" : "#9ca3af",
//               boxShadow: 'none',
//             },
//           }}
//         >
//           Continuer
//         </Button>
//       </DialogActions>
//     </Dialog>
//   );
// }
