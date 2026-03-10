import { useEffect, useState, useMemo } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  InputBase,
  Box,
  Tabs,
  Tab,
  Tooltip,
  Avatar,
  Card,
  CardContent,
  Divider,
  Chip,
  BottomNavigation,
  BottomNavigationAction,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Menu,
  MenuItem,
  ListItemIcon,
} from "@mui/material";
import {
  MapPin,
  Activity,
  AlertTriangle,
  Users,
  Filter,
  RefreshCw,
  Info,
  Globe,
  Menu as MenuIcon,
  PlusSquare,
  FileUp,
  Sun,
  Moon,
  LogOut,
  Image as ImageIcon
} from "lucide-react";

import { useZoneApi } from "../../state/axiosApi";
import { Zone } from "../../state/api";
import OchaLogo from "../../assets/images/ocha-lockup-blue.svg";
import { useAppSelector, useAppDispatch } from "../../redux";
import ModalCreateZone from "./ModalCreateZone";
import ModalImportZones from "./ModalImportZones";
import ModalEditZone from "./ModalEditZone";
import ModalZoneDetails from "./ModalZoneDetails";
import ModalConfirmDelete from "../../components/dashboard/ModalConfirmDelete";
import toast from "react-hot-toast";

import { Orbit } from "@uiball/loaders";
import { motion, AnimatePresence } from "framer-motion";
import { setIsDarkMode } from "../../state";
import useAuth from "../../hooks/useAuth";
import { HumanitarianImageSelectModal } from "./HumanitarianImageSelectModal";
import { env } from "../../env";
import useLogout from "../../hooks/useLogout";

const overlayHover = {
  transition: "background-color 0.2s ease",
  "&:hover": { backgroundColor: "rgba(0,0,0,0.04)" },
};

const CoordinationDashboard: React.FC = () => {
  // @ts-ignore
  const { auth: { role } } = useAuth();
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? "dark" : "light",
          background: {
            default: isDarkMode ? "#121212" : "#f9fafb",
            paper: isDarkMode ? "#1e1e1e" : "#ffffff",
          },
        },
      }),
    [isDarkMode]
  );

  const [allZones, setAllZones] = useState<Zone[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [selType, setSelType] = useState<"All" | "site" | "camp" | "community">(
    "All"
  );
  const [footerValue, setFooterValue] = useState("explore");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const [anchorElZone, setAnchorElZone] = useState<{
    [key: string]: HTMLElement | null;
  }>({});
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [zoneToDelete, setZoneToDelete] = useState<Zone | null>(null);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const logout = useLogout();

  const { deleteZone, getZones, updateZoneImage } = useZoneApi();

  const [openImageModal, setOpenImageModal] = useState(false);

  const handleImageUpload = async (file: File) => {
    if (!selectedZone) return;

    try {
      await updateZoneImage(selectedZone.id, file);
      toast.success("Image de la zone mise à jour avec succès");
      await refetchZones();
    } catch (error) {
      toast.error("Erreur lors de la mise à jour de l'image");
      console.error(error);
    } finally {
      setOpenImageModal(false);
      setSelectedZone(null);
    }
  };

  const refetchZones = async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const fetched = await getZones(selType !== "All" ? selType : undefined, {
        signal,
      });
      setAllZones(fetched);
      setZones(fetched);
    } catch (error: any) {
      if (error.name !== "CanceledError" && error.name !== "AbortError") {
        // toast.open("Erreur lors du chargement des zones", "error");
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const ctrl = new AbortController();
    refetchZones(ctrl.signal);
    return () => ctrl.abort();
  }, [selType]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => setAnchorEl(null);

  const handleMenuOpenForZone = (
    event: React.MouseEvent<HTMLElement>,
    id: number
  ) => {
    setAnchorElZone((prev) => ({ ...prev, [id]: event.currentTarget }));
  };

  const handleMenuCloseForZone = (id: number) => {
    setAnchorElZone((prev) => ({ ...prev, [id]: null }));
  };

  const handleShowDetails = (zone: Zone) => {
    setSelectedZone(zone);
    setShowDetailModal(true);
  };

  const handleEditZone = (zone: Zone) => {
    setSelectedZone(zone);
    setShowEditModal(true);
  };

  const handleOpenDeleteModal = (zone: Zone) => {
    setZoneToDelete(zone);
    setDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setZoneToDelete(null);
    setDeleteModalOpen(false);
  };

  const handleDeleteZone = async () => {
    if (!zoneToDelete) return;

    try {
      await deleteZone(zoneToDelete.id);
      toast.success(`Zone « ${zoneToDelete.name} » supprimée avec succès`);
      await refetchZones();
    } catch (error: any) {
      if (error.response && error.response.data && error.response.data.message) {
        console.error("Détails de l'erreur :", error.response.data.message);
        toast.error(error.response.data.message);
      }
    } finally {
      handleCloseDeleteModal();
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'emergency':
        return 'URGENCE'; // Réponse vitale immédiate (24-48h)
      case 'critical':
        return 'CRITIQUE'; // Besoins sévères, action urgente (3-7 jours)
      case 'high':
        return 'ÉLEVÉE'; // Risques importants (1-2 semaines)
      case 'medium':
        return 'MOYENNE'; // Important mais non urgent (2-4 semaines)
      case 'low':
        return 'FAIBLE'; // Situation stable (pas d'urgence)
      default:
        return priority.toUpperCase();
    }
  };

  const confirmLogout = async () => {
    await logout();
    setShowLogoutConfirm(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        className={`min-h-screen flex flex-col ${isDarkMode ? "bg-dark-bg text-gray-200" : "bg-gray-50 text-gray-900"}`}
      >
        {/* AppBar */}
        <AppBar
          position="sticky"
          sx={{
            bgcolor: theme.palette.background.paper,
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <Toolbar className="flex justify-between">
            <Box className="flex items-center gap-3">
              <a href="/">
                <img src={OchaLogo} alt="OCHA Logo" className="h-10 w-auto" />
              </a>
              <Typography variant="h6" sx={{ fontWeight: "bold", color: theme.palette.text.primary }}>
                Tableau de Bord Multiacteurs
              </Typography>
            </Box>
            <Box className="flex items-center gap-2">
              <Tooltip title="Administration">
                <a href="/dashboard">
                  <IconButton color="primary">
                    <Users size={20} />
                  </IconButton>
                </a>
              </Tooltip>
              <IconButton onClick={handleMenuOpen}>
                <Avatar src="/user-avatar.jpg" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={openMenu}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem
                  onClick={() => {
                    dispatch(setIsDarkMode(!isDarkMode));
                    handleMenuClose();
                  }}
                >
                  <ListItemIcon>
                    {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                  </ListItemIcon>
                  {isDarkMode ? "Mode Clair" : "Mode Sombre"}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleMenuClose();
                    setShowLogoutConfirm(true);
                  }}
                >
                  <ListItemIcon>
                    <LogOut size={18} />
                  </ListItemIcon>
                  Déconnexion
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Tabs & Search */}
        <Box
          className="sticky top-[64px] py-3 px-6"
          sx={{
            backdropFilter: "blur(6px)",
            zIndex: 1000,
            bgcolor: (theme) => theme.palette.background.paper + "E6",
          }}
        >
          <Box className="flex items-center gap-4 justify-between">
            <Tabs value={selType} onChange={(e, v) => setSelType(v)}>
              <Tab label="Toutes" value="All" />
              <Tab label="Sites" value="site" />
              <Tab label="Camps" value="camp" />
              <Tab label="Communautés" value="community" />
            </Tabs>

            <Box sx={{ position: "relative" }}>
              <InputBase
                placeholder="Rechercher..."
                sx={(theme) => ({
                  borderRadius: "9999px",
                  px: 2,
                  py: 1,
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? theme.palette.grey[800]
                      : theme.palette.grey[200],
                  color: theme.palette.text.primary,
                  width: "100%",
                })}
                startAdornment={
                  <Filter size={18} style={{ opacity: 0.6, marginRight: 8 }} />
                }
                onChange={(e) => {
                  const search = e.target.value.toLowerCase();
                  const filtered = allZones.filter((z) =>
                    z.name.toLowerCase().includes(search)
                  );
                  setZones(filtered);
                }}
              />
            </Box>
          </Box>
        </Box>

        {/* Cards */}
        <Box className="relative flex-1 p-6 overflow-y-auto">
          <Box className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {zones.map((z) => (
              <Card key={z.id} sx={{ ...overlayHover }}>
                <Box sx={{ position: "relative" }}>
                  <img
                    src={z.imageUrl
                      ? `${env.API_BASE_URL}${z.imageUrl}` 
                      : "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80"
                    }
                    alt={z.name}
                    className="h-32 w-full object-cover"
                  />
                </Box>
                <CardContent className="space-y-2">
                  <Box className="flex items-center justify-between">
                    <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                      {z.name}
                    </Typography>
                    <Chip
                      label={getPriorityLabel(z.priorityLevel)}
                      className="px-1.5 py-0.5 text-xs bg-gray-300 dark:bg-gray-700"
                    />
                  </Box>
                  <Divider light />
                  <Box className="flex items-center gap-2 text-sm opacity-80">
                    <MapPin size={16} />{" "}
                    <span className="capitalize">{z.type}</span>
                  </Box>
                  <Box className="flex items-center gap-2 text-sm opacity-80">
                    <Activity size={16} /> {z.interventions.length}{" "}
                    interventions
                  </Box>
                  {z.interventions.length ? (
                    <Box className="pt-2 space-y-1">
                      {z.interventions.slice(0, 3).map((i) => (
                        <Tooltip key={i.id} title={i.description}>
                          <Box className="flex items-center gap-2 text-sm hover:text-blue-600 cursor-pointer">
                            <Info size={14} />{" "}
                            <span className="truncate">{i.title}</span>
                          </Box>
                        </Tooltip>
                      ))}
                    </Box>
                  ) : (
                    <Box className="pt-2 flex items-center gap-2 text-sm opacity-70">
                      <AlertTriangle size={16} /> Aucune intervention
                    </Box>
                  )}
                  <Box className="pt-4 flex items-center gap-2">
                    <Tooltip title="Visualiser">
                      <IconButton size="small">
                        <Globe size={16} />
                      </IconButton>
                    </Tooltip>
                    {/* <Tooltip title="Options">
                      <IconButton size="small"><MenuIcon size={16} /></IconButton>
                    </Tooltip> */}
                    <Box>
                      <Tooltip title="Options">
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpenForZone(e, z.id)}
                        >
                          <MenuIcon size={16} />
                        </IconButton>
                      </Tooltip>
                      <Menu
                        anchorEl={anchorElZone[z.id]}
                        open={Boolean(anchorElZone[z.id])}
                        onClose={() => handleMenuCloseForZone(z.id)}
                        anchorOrigin={{
                          vertical: "bottom",
                          horizontal: "right",
                        }}
                        transformOrigin={{
                          vertical: "top",
                          horizontal: "right",
                        }}
                      >
                        {/* <MenuItem onClick={() => handleShowDetails(z)}> */}
                        <MenuItem
                          onClick={() => {
                            handleShowDetails(z);
                            handleMenuCloseForZone(z.id);
                          }}
                        >
                          <ListItemIcon>
                            <Info size={16} />
                          </ListItemIcon>
                          Voir plus
                        </MenuItem>
                        {role !== 4500 && (
                          <MenuItem
                            onClick={() => {
                              handleEditZone(z);
                              handleMenuCloseForZone(z.id);
                            }}
                          >
                            <ListItemIcon>
                              <Activity size={16} />
                            </ListItemIcon>
                            Nos assistances
                          </MenuItem>
                        )}
                        {role === 4500 && <>
                          <MenuItem
                            onClick={() => {
                              handleEditZone(z);
                              handleMenuCloseForZone(z.id);
                            }}
                          >
                            <ListItemIcon>
                              <Activity size={16} />
                            </ListItemIcon>
                            Modifier
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setSelectedZone(z);
                              setOpenImageModal(true);
                              handleMenuCloseForZone(z.id);
                            }}
                          >
                            <ListItemIcon>
                              <ImageIcon size={16} /> {/* Vous devrez importer ImageIcon depuis lucide-react */}
                            </ListItemIcon>
                            Changer l'image
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              handleOpenDeleteModal(z);
                              handleMenuCloseForZone(z.id);
                            }}
                          >
                            <ListItemIcon>
                              <AlertTriangle size={16} className="text-red-500 dark:text-red-400" />
                            </ListItemIcon>
                            <span className="text-red-500 dark:text-red-400">Supprimer</span>
                          </MenuItem>
                        </>}
                      </Menu>
                    </Box>

                    <Tooltip title="Nouveau">
                      <IconButton size="small">
                        <RefreshCw size={16} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>

          {/* Loader Overlay */}
          {/* <AnimatePresence>
            {loading && (
              <motion.div
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/60 dark:bg-black/30 backdrop-blur-sm rounded-xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Orbit size={50} color={isDarkMode ? "#fff" : "#2563eb"} />
                <span className="mt-4 text-base font-medium text-gray-700 dark:text-gray-100">
                  Chargement des zones...
                </span>
              </motion.div>
            )}
          </AnimatePresence> */}
          {/* Loader Overlay */}
          <AnimatePresence>
            {loading && (
              <motion.div
                className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/60 dark:bg-black/30 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Orbit size={50} color={isDarkMode ? "#fff" : "#2563eb"} />
                <span className="mt-4 text-base font-medium text-gray-700 dark:text-gray-100">
                  Chargement des zones...
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        {/* Footer */}
        <BottomNavigation
          value={footerValue}
          onChange={(e, v) => setFooterValue(v)}
          showLabels
          sx={{
            position: "sticky",
            bottom: 0,
            bgcolor: theme.palette.background.paper,
            boxShadow: "0 -2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <BottomNavigationAction
            label="Explorer"
            value="explore"
            icon={<Globe />}
          />
          {role === 4500 && (
            <BottomNavigationAction
              label="Créer"
              value="create"
              icon={<PlusSquare />}
              onClick={() => setShowCreateModal(true)}
            />
          )}
          {role === 4500 && (
            <BottomNavigationAction
              label="Importer"
              value="import"
              icon={<FileUp />}
              onClick={() => setShowImportModal(true)}
            />
          )}
          <BottomNavigationAction
            label="Rafraîchir"
            value="refresh"
            icon={<RefreshCw />}
            onClick={() => refetchZones()}
          />
          <BottomNavigationAction
            label="Coordonnées"
            value="contact"
            icon={<Users />}
            onClick={() => setOpenImageModal(true)}
          />
        </BottomNavigation>
      </Box>

      {/* Modaux */}
      {showCreateModal && (
        <ModalCreateZone
          open={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => refetchZones()}
          />
        )}
      {showImportModal && (
        <ModalImportZones
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        onSuccess={() => refetchZones()}
        />
      )}
      {showEditModal && selectedZone && (
        <ModalEditZone
          open={showEditModal}
          onClose={() => setShowEditModal(false)}
          zone={selectedZone}
          onSuccess={() => refetchZones()}
        />
      )}
      {showDetailModal && selectedZone && (
        <ModalZoneDetails
          open={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          zone={selectedZone}
        />
      )}
      <ModalConfirmDelete
        open={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleDeleteZone}
        title={zoneToDelete?.name}
        type="delete"
      />
      {/* Logout Confirmation Modal */}
      <ModalConfirmDelete
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        type={"signout"}
      />
      <HumanitarianImageSelectModal
        open={openImageModal}
        onClose={() => {
          setOpenImageModal(false);
          setSelectedZone(null);
        }}
        onImageSelect={handleImageUpload}
      />
    </ThemeProvider>
  );
};

export default CoordinationDashboard;
