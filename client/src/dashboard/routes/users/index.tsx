import { useEffect, useState } from "react";
import {
  DataGrid,
  GridColDef,
  GridToolbarContainer,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import { Avatar, IconButton, Menu, MenuItem } from "@mui/material";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useAppSelector } from "../../../redux";
import { useUserApi } from "../../../state/axiosApi";
import Header from "../../../components/dashboard/Header";
import { dataGridClassNames, dataGridSxStyles } from "../../../lib/utils";
import ModalConfirmDelete from "../../../components/dashboard/ModalConfirmDelete";
import { useToast } from "../../../hooks/useToast";
import { Role } from "../../../state/api";
import { RoleChangeModal } from "./RoleChangeModal";
import useAuth from "../../../hooks/useAuth";

const CustomToolbar = () => (
  <GridToolbarContainer className="toolbar flex gap-2">
    <GridToolbarFilterButton />
    <GridToolbarExport />
  </GridToolbarContainer>
);

const Users = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [userToUpdate, setUserToUpdate] = useState<{
    id: number;
    name: string;
    currentRole: Role;
  } | null>(null);
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const { getAllOrganizationMembers, deleteUser, updateUserRole, toggleUserLock } = useUserApi();
  const toast = useToast();
  // @ts-ignore
  const { auth: { role } } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const data = await getAllOrganizationMembers();
        
        const formattedUsers = data.map(user => ({
          id: user.id,
          fullName: user.fullName || 'Non renseigné',
          email: user.userCredential?.email || '',
          role: user.userCredential?.role || 'user',
          phone: user.phone || '',
          organization: user.organization?.name || '',
          profilePictureUrl: user.profilePictureUrl,
          createdAt: new Date(user.createdAt).toLocaleDateString('fr-FR'),
          lastLogin: user.userCredential?.lastLogin 
            ? new Date(user.userCredential.lastLogin).toLocaleString('fr-FR') 
            : 'Jamais',
          status: user.userCredential?.isLocked ? 'Bloqué' : 'Actif',
          failedAttempts: user.userCredential?.failedAttempts || 0
        }));

        setUsers(formattedUsers);
      } catch (error) {
        console.error("Error fetching users:", error);
        setIsError(true);
        toast.open("Erreur lors du chargement des utilisateurs", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Actions menu
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, userId: number) => {
    setAnchorEl(event.currentTarget);
    setSelectedUserId(userId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUserId(null);
  };

  const handleDeleteClick = (userId: number) => {
    setUserToDelete(userId);
    setDeleteModalOpen(true);
    handleMenuClose();
  };

  const handleRoleChangeClick = () => {
    if (!selectedUserId) return;
    
    const user = users.find(u => u.id === selectedUserId);
    if (user) {
      setUserToUpdate({
        id: selectedUserId,
        name: user.fullName || 'Utilisateur',
        currentRole: user.role
      });
      setRoleModalOpen(true);
    }
    handleMenuClose();
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    
    try {
      await deleteUser(userToDelete);
      setUsers(users.filter(user => user.id !== userToDelete));
      toast.open("Utilisateur supprimé avec succès", "success");
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.open("Échec de la suppression de l'utilisateur", "error");
    } finally {
      setDeleteModalOpen(false);
      setUserToDelete(null);
    }
  };

  const handleConfirmRoleChange = async (newRole: Role) => {
    if (!userToUpdate) return;
    
    try {
      await updateUserRole(userToUpdate.id, newRole);
      setUsers(users.map(user => 
        user.id === userToUpdate.id ? { ...user, role: newRole } : user
      ));
      toast.open("Rôle mis à jour avec succès", "success");
    } catch (error) {
      console.error("Erreur lors de la mise à jour du rôle:", error);
      toast.open("Échec de la mise à jour du rôle", "error");
    } finally {
      setRoleModalOpen(false);
      setUserToUpdate(null);
    }
  };

  const handleAction = async (action: string) => {
    if (!selectedUserId) return;
    
    try {
      switch (action) {
        case 'toggle_lock':
          const user = users.find(u => u.id === selectedUserId);
          if (user) {
            const result = await toggleUserLock(selectedUserId);
            setUsers(users.map(u => 
              u.id === selectedUserId ? { 
                ...u, 
                status: result.user.isLocked ? 'Bloqué' : 'Actif',
                failedAttempts: result.user.failedAttempts
              } : u
            ));
            toast.open(result.message, "success");
          }
          break;
          
        case 'reset_password':
          console.log('Reset password action');
          toast.open("Fonctionnalité de réinitialisation à implémenter", "info");
          break;
          
        default:
          console.warn(`Action non gérée: ${action}`);
      }
    } catch (error) {
      console.error(`Erreur lors de l'action ${action}:`, error);
      toast.open(`Erreur lors de l'action: ${action}`, "error");
    } finally {
      handleMenuClose();
    }
  };

  const columns: GridColDef[] = [
    { 
      field: "id", 
      headerName: "ID", 
      width: 80 
    },
    { 
      field: "profile", 
      headerName: "Profil", 
      width: 250,
      renderCell: (params) => (
        <div className="flex items-center gap-3 h-full">
          <div className="flex-shrink-0">
            {params.row.profilePictureUrl ? (
              <img
                src={params.row.profilePictureUrl}
                alt={params.row.fullName}
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <Avatar className="h-9 w-9 bg-blue-100 text-blue-600">
                {params.row.fullName?.charAt(0) || '?'}
              </Avatar>
            )}
          </div>
          <div className="flex flex-col justify-center h-full py-[2px]">
            <div className="font-medium leading-[1.25]">{params.row.fullName || 'Non renseigné'}</div>
            <div 
              className="text-xs text-gray-500 break-all leading-[1.25]"
              style={{ wordBreak: 'break-word' }}
            >
              {params.row.email}
            </div>
          </div>
        </div>
      )
    },
    { 
      field: "role", 
      headerName: "Rôle", 
      width: 120,
      renderCell: (params) => (
        <span className="capitalize">
          {params.value}
        </span>
      )
    },
    { 
      field: "failedAttempts", 
      headerName: "Tentatives échouées", 
      width: 150,
      renderCell: (params) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          params.value > 3 ? 'bg-red-100 text-red-800' : 
          params.value > 0 ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
        }`}>
          {params.value}
        </span>
      )
    },
    { 
      field: "organization", 
      headerName: "Organisation", 
      width: 180 
    },
    { 
      field: "phone", 
      headerName: "Téléphone", 
      width: 150 
    },
    { 
      field: "status", 
      headerName: "Statut", 
      width: 100,
      renderCell: (params) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          params.value === 'Bloqué' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
        }`}>
          {params.value}
        </span>
      )
    },
    { 
      field: "createdAt", 
      headerName: "Créé le", 
      width: 120 
    },
    { 
      field: "lastLogin", 
      headerName: "Dernière connexion", 
      width: 180 
    },
    {
    field: "actions", 
    headerName: "Actions", 
    type: "actions",
    width: 80,
    getActions: (params) => [4500, 7000].includes(role) ? [
      <IconButton
        aria-label="more"
        aria-controls={`actions-menu-${params.id}`}
        aria-haspopup="true"
        onClick={(e) => handleMenuClick(e, params.row.id)}
        size="small"
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>
    ] : [
      <IconButton
        aria-label="more"
        // disabled
        size="small"
        onClick={() => toast.open("Action non disponible pour ce rôle", "info")}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>
    ]
  }
  ];

  return (
    <div className="flex w-full flex-col p-8">
      <Header name="Gestion des Utilisateurs" />
      <div style={{ height: 650, width: "100%" }}>
        <DataGrid
          rows={users}
          columns={columns}
          getRowId={(row) => row.id}
          pagination
          slots={{
            toolbar: CustomToolbar,
          }}
          className={dataGridClassNames}
          sx={dataGridSxStyles(isDarkMode)}
          localeText={{
            toolbarExport: "Exporter",
            toolbarExportCSV: "Exporter en CSV",
            toolbarExportPrint: "Imprimer",
            filterPanelAddFilter: "Ajouter un filtre",
            filterPanelRemoveAll: "Supprimer tout",
            filterPanelOperator: "Opérateur",
            filterPanelOperatorAnd: "Et",
            filterPanelOperatorOr: "Ou",
            filterPanelColumns: "Colonnes",
            filterPanelInputLabel: "Valeur",
            filterPanelInputPlaceholder: "Filtrer la valeur",
            noRowsLabel: "Aucun utilisateur trouvé",
          }}
        />
      </div>

      {/* Menu des actions */}
      <Menu
        id="actions-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {role === 7000 && <MenuItem onClick={handleRoleChangeClick}>Changer le rôle</MenuItem>}
        <MenuItem onClick={() => handleAction('reset_password')}>Réinitialiser mot de passe</MenuItem>
        <MenuItem onClick={() => handleAction('toggle_lock')}>
          {users.find(u => u.id === selectedUserId)?.status === 'Actif' ? 'Bloquer' : 'Débloquer'}
        </MenuItem>
        <MenuItem onClick={() => handleDeleteClick(selectedUserId!)} className="text-red-600">Supprimer</MenuItem>
      </Menu>

      {/* Modal de confirmation de suppression */}
      <ModalConfirmDelete
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title={`l'utilisateur ${users.find(u => u.id === userToDelete)?.fullName || ''}`}
        description={
          <div className="mt-2 text-sm">
            <p>Cette action supprimera définitivement le compte utilisateur.</p>
            <p className="font-medium mt-1">Toutes les données associées seront perdues.</p>
          </div>
        }
        type="delete"
      />

      {/* Modal de changement de rôle */}
      <RoleChangeModal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        onConfirm={handleConfirmRoleChange}
        currentRole={userToUpdate?.currentRole || 'user'}
        userName={userToUpdate?.name || 'Utilisateur'}
      />
    </div>
  );
};

export default Users;

