import { useEffect, useState } from "react";
import { useAppSelector } from "../../../redux";
import { 
  DataGrid, 
  GridColDef, 
  GridActionsCellItem,
  GridRowParams
} from "@mui/x-data-grid";
import { 
  Box, 
  Chip, 
  Paper, 
  Typography,
  Avatar,
  Button,
  Tooltip
} from "@mui/material";
import {
  Refresh,
  Add,
  Visibility,
  Edit,
  LockReset,
  ToggleOn,
  ToggleOff,
  GroupAdd,
  Delete
} from "@mui/icons-material";
import { useOrganizationApi } from "../../../state/axiosApi";
import { Organization } from "../../../state/api";
import { formatFrenchDate } from "../../../utils/dateFormatter";
import EmptyState from "../../../components/common/EmptyState";
import OrganizationQuickView from "./OrganizationQuickView";
import NewOrganizationDialog from "./NewOrganizationDialog";
import EditOrganizationDialog from "./EditOrganizationDialog";
import { dataGridClassNames, dataGridSxStyles } from "../../../lib/utils";
import toast from "react-hot-toast";
import ModalConfirmDelete from "../../../components/dashboard/ModalConfirmDelete";

const OrganizationsDashboard = () => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [selectedOrgToDelete, setSelectedOrgToDelete] = useState<Organization | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const {
    getAllOrganizations,
    createOrganization,
    toggleOrganizationStatus,
    regenerateAccessCode,
    updateOrganization,
    deleteOrganization
  } = useOrganizationApi();

  // Columns configuration
  const columns: GridColDef[] = [
    {
      field: "logo",
      headerName: "",
      width: 60,
      renderCell: (params) => (
        <Avatar 
          sx={{ 
            bgcolor: '#1976d2',
            width: 32, 
            height: 32,
            color: '#fff'
          }}
          src={params.row.logoUrl}
        >
          {params.row.name.charAt(0)}
        </Avatar>
      ),
      sortable: false,
      filterable: false
    },
    { 
      field: "name", 
      headerName: "Nom", 
      width: 180,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          <Typography variant="body2" noWrap sx={{ color: isDarkMode ? '#e5e7eb' : '#212121' }}>
            {params.value}
          </Typography>
        </Tooltip>
      )
    },
    {
      field: "type",
      headerName: "Type",
      width: 150,
      renderCell: (params) => {
        const humanitarianTypeMap: Record<string, {label: string, description: string}> = {
          COORDINATOR: {
            label: "Coordinateur",
            description: "OCHA, Clusters, Mécanismes de coordination"
          },
          IMPLEMENTER: {
            label: "Opérateur terrain",
            description: "ONG locales/internationales, Agences ONU implémentatrices"
          },
          DONOR: {
            label: "Bailleur",
            description: "Financeurs, donateurs institutionnels"
          },
          GOVERNMENT: {
            label: "Autorités",
            description: "Gouvernement, administrations publiques"
          }
        };

        // Couleurs adaptées
        const typeColors = {
          COORDINATOR: "#0066CC",  // Bleu OCHA
          IMPLEMENTER: "#00AA5B",   // Vert opérations
          DONOR: "#FF9500",         // Orange finance
          GOVERNMENT: "#5C27FE"     // Violet autorités
        };

        const typeInfo = humanitarianTypeMap[params.value] || {label: params.value, description: ""};

        return (
          <Tooltip title={typeInfo.description} arrow>
            <Chip 
              label={typeInfo.label}
              size="small"
              sx={{
                backgroundColor: isDarkMode 
                  ? `${typeColors[params.value]}15`  // Opacité 15% en dark
                  : `${typeColors[params.value]}10`,
                color: typeColors[params.value],
                borderColor: typeColors[params.value],
                fontWeight: 600,
                '& .MuiChip-label': {
                }
              }}
              variant="outlined"
            />
          </Tooltip>
        );
      }
    },
    {
      field: "status",
      headerName: "Statut",
      width: 110,
      renderCell: (params) => (
        <Box display="flex" alignItems="center">
          {params.value === "active" ? (
            <ToggleOn color="success" fontSize="small" />
          ) : (
            <ToggleOff color="error" fontSize="small" />
          )}
          <Typography ml={1} variant="caption" sx={{ color: isDarkMode ? '#9e9e9e' : '#757575' }}>
            {params.value === "active" ? "Active" : "Inactive"}
          </Typography>
        </Box>
      )
    },
    {
      field: "createdAt",
      headerName: "Créée le",
      width: 120,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ color: isDarkMode ? '#9e9e9e' : '#757575' }}>
          {formatFrenchDate(params.value)}
        </Typography>
      )
    },
    {
      field: "userCount",
      headerName: "Membres",
      width: 90,
      renderCell: (params) => (
        <Chip 
          label={params.row._count?.userProfiles || 0}
          size="small"
          avatar={<GroupAdd fontSize="small" sx={{ color: isDarkMode ? '#9e9e9e' : '#757575' }} />}
          sx={{
            borderColor: isDarkMode ? '#2d3135' : '#e0e0e0',
            backgroundColor: isDarkMode ? '#1a1a1a' : '#f5f5f5',
            color: isDarkMode ? '#e5e7eb' : '#212121'
          }}
        />
      )
    },
    {
      field: "actions",
      type: "actions",
      width: 120,
      getActions: (params: GridRowParams) => [
        <GridActionsCellItem
          icon={<Visibility fontSize="small" />}
          label="Voir"
          onClick={() => {
            setSelectedOrg(params.row);
            setIsQuickViewOpen(true);
          }}
          showInMenu
          sx={{ color: isDarkMode ? '#9e9e9e' : '#757575' }}
        />,
        <GridActionsCellItem
          icon={<Edit fontSize="small" />}
          label="Modifier"
          onClick={() => {
            setSelectedOrg(params.row);
            setIsEditDialogOpen(true);
          }}
          showInMenu
          sx={{ color: isDarkMode ? '#9e9e9e' : '#757575' }}
        />,
        <GridActionsCellItem
          icon={<Delete fontSize="small" />}
          label="Supprimer"
          onClick={() => {
            setSelectedOrgToDelete(params.row);
            setIsDeleteModalOpen(true);
          }}
          showInMenu
          sx={{ color: isDarkMode ? '#f44336' : '#f44336' }}
        />,
        <GridActionsCellItem
          icon={<LockReset fontSize="small" />}
          label="Regénérer code"
          onClick={async () => {
            await regenerateAccessCode(params.row.id);
            refreshData();
          }}
          showInMenu
          sx={{ color: isDarkMode ? '#9e9e9e' : '#757575' }}
        />,
        <GridActionsCellItem
          icon={params.row.status === "active" ? 
            <ToggleOff fontSize="small" /> : 
            <ToggleOn fontSize="small" />}
          label={params.row.status === "active" ? "Désactiver" : "Activer"}
           onClick={async () => {
            try {
              const response = await toggleOrganizationStatus(params.row.id);
              toast.success(response.message || "Statut mis à jour avec succès");
              
              refreshData();
            } catch (error: any) {
              const errorMessage = error.response?.data?.message 
                || error.message 
                || "Erreur lors de la mise à jour";
              toast.error(errorMessage);
            }
          }}
          showInMenu
          sx={{ 
            color: params.row.status === "active" ? 
              '#f44336' : '#4caf50'
          }}
        />
      ]
    }
  ];

  // Fetch data
  const refreshData = async () => {
    setIsLoading(true);
    try {
      const data = await getAllOrganizations();
      setOrganizations(data);
    } catch (error) {
      console.error("Error fetching organizations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Handle organization creation
  const handleCreateOrganization = async (values: {
    name: string;
    type: string;
    description?: string;
  }) => {
    try {
      await createOrganization(values);
      refreshData();
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error("Error creating organization:", error);
    }
  };

  const handleUpdateOrganization = async (organizationId: number, updateData: {
    name?: string;
    description?: string;
    address?: string;
    type?: 'COORDINATOR' | 'IMPLEMENTER' | 'DONOR' | 'GOVERNMENT';
    status?: 'active' | 'suspended';
  }) => {
    try {
      await updateOrganization(organizationId, updateData);
      refreshData();
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error("Error updating organization:", error);
    }
  };

  const handleDeleteOrganization = async () => {
    if (!selectedOrgToDelete) return;
    
    try {
      await deleteOrganization(selectedOrgToDelete.id);
      toast.success("Organisation supprimée avec succès");
      refreshData();
      setIsDeleteModalOpen(false);
      setSelectedOrgToDelete(null);
    } catch (error) {
      toast.error("Échec de la suppression - L'organisation contient peut-être des données associées");
      console.error("Delete error:", error);
    }
  };

  return (
    <Box sx={{ 
      height: "100%", 
      display: "flex", 
      flexDirection: "column",
      backgroundColor: isDarkMode ? '#121212' : '#ffffff'
    }}>
      <Paper 
        sx={{ 
          p: 2, 
          mb: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: isDarkMode ? 
            "linear-gradient(45deg, #1a1a1a 30%, #2a2a2a 90%)" :
            "linear-gradient(45deg, #f5f7fa 30%, #e4e8f0 90%)"
        }}
        elevation={1}
      >
        <Typography variant="h5" component="h1" sx={{ color: isDarkMode ? '#e5e7eb' : '#212121' }}>
          Gestion des Organisations
        </Typography>
        
        <Box>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={refreshData}
            sx={{ 
              mr: 2,
              backgroundColor: '#1976d2',
              '&:hover': {
                backgroundColor: '#1565c0'
              }
            }}
          >
            Actualiser
          </Button>
          
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setIsCreateDialogOpen(true)}
            sx={{
              backgroundColor: '#1976d2',
              '&:hover': {
                backgroundColor: '#1565c0'
              }
            }}
          >
            Nouvelle Organisation
          </Button>
        </Box>
      </Paper>

      {/* Data Grid */}
      <Paper sx={{ 
        flex: 1, 
        p: 1,
        backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff'
      }}>
        {organizations.length > 0 ? (
          <DataGrid
            rows={organizations}
            columns={columns}
            loading={isLoading}
            className={dataGridClassNames}
            sx={dataGridSxStyles(isDarkMode)}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } }
            }}
            pageSizeOptions={[5, 10, 25]}
            disableRowSelectionOnClick
          />
        ) : (
          <EmptyState
            title="Aucune organisation trouvée"
            description="Commencez par créer votre première organisation"
            action={
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setIsCreateDialogOpen(true)}
                sx={{
                  backgroundColor: '#1976d2',
                  '&:hover': {
                    backgroundColor: '#1565c0'
                  }
                }}
              >
                Créer une organisation
              </Button>
            }
          />
        )}
      </Paper>

      {/* Modals */}
      <OrganizationQuickView
        open={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        organization={selectedOrg}
        isDarkMode={isDarkMode}
      />
      
      <NewOrganizationDialog
        open={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSubmit={handleCreateOrganization}
        isDarkMode={isDarkMode}
      />

      {selectedOrg && (
        <EditOrganizationDialog
          open={isEditDialogOpen}
          onClose={() => setIsEditDialogOpen(false)}
          organization={selectedOrg}
          onUpdate={handleUpdateOrganization}
          isDarkMode={isDarkMode}
        />
      )}

      <ModalConfirmDelete
        open={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedOrgToDelete(null);
        }}
        onConfirm={handleDeleteOrganization}
        title={`l'organisation "${selectedOrgToDelete?.name}"`}
      />
    </Box>
  );
};

export default OrganizationsDashboard;

