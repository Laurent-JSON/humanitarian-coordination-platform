import React, { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slide,
  Divider,
  Drawer
} from '@mui/material';
import {
  Close,
  Delete,
  MoreVert,
  Notifications,
  Warning,
  Info,
  Mail,
  CheckCircle,
  ArrowForward
} from '@mui/icons-material';
import { TransitionProps } from '@mui/material/transitions';
import { useAppSelector } from "../../../redux";
import { useNotificationApi } from "../../../state/axiosApi";

interface Notification {
  id: number;
  type: 'DUPLICATION_WARNING' | 'NEW_INTERVENTION' | 'DATA_UPDATE' | 'SYSTEM_ALERT';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  userId?: number | null;
  organizationId?: number | null;
  interventionId?: number | null;
  zoneId?: number | null;
}

interface NotificationModalProps {
  notifications: Notification[];
  onClose: () => void;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const NotificationModal: React.FC<NotificationModalProps> = ({ notifications, onClose }) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const theme = useTheme();
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  // Utilise les bons noms de fonctions
  const {
    getInterventionNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotificationsForIntervention,
  } = useNotificationApi();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, notification: Notification) => {
    setAnchorEl(event.currentTarget);
    setSelectedNotification(notification);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleViewDetails = () => {
    setDetailsOpen(true);
    handleMenuClose();
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
  };

  // Marquer une notification comme lue
  const handleMarkAsRead = async () => {
    if (selectedNotification) {
      await markNotificationAsRead(selectedNotification.id);
      handleMenuClose();
      // Ici tu peux re-fetch ou mettre à jour localement
    }
  };

  // Marquer toutes comme lues
  const handleMarkAllAsRead = async () => {
    if (notifications.length > 0) {
      await markAllNotificationsAsRead(notifications[0].interventionId!);
      // Ici tu peux re-fetch ou mettre à jour localement
    }
  };

  // Supprimer une notification
  const handleDelete = async () => {
    if (selectedNotification) {
      await deleteNotification(selectedNotification.id);
      handleMenuClose();
      // Ici tu peux re-fetch ou mettre à jour localement
    }
  };

  // Supprimer toutes les notifications de l'intervention
  const handleDeleteAll = async () => {
    if (notifications.length > 0) {
      await deleteAllNotificationsForIntervention(notifications[0].interventionId!);
      // Ici tu peux re-fetch ou mettre à jour localement
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'DUPLICATION_WARNING':
        return <Warning color="warning" />;
      case 'NEW_INTERVENTION':
        return <Mail color="info" />;
      case 'DATA_UPDATE':
        return <Info color="info" />;
      case 'SYSTEM_ALERT':
        return <Warning color="error" />;
      default:
        return <Notifications color="primary" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <>
      
      <Drawer
        anchor="right"
        open={true}
        onClose={onClose} // <-- Ferme le modal si on clique en dehors ou sur la croix
        PaperProps={{
          sx: {
            width: 420,
            height: '100vh',
            bgcolor: isDarkMode ? '#181a20' : 'background.paper',
            color: isDarkMode ? '#e5e7eb' : 'inherit',
            borderLeft: `1px solid ${isDarkMode ? '#333' : theme.palette.divider}`,
            boxShadow: 'rgba(0, 0, 0, 0.3) 0px 0px 20px',
            display: 'flex',
            flexDirection: 'column',
          }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderBottom: '1px solid',
            borderColor: isDarkMode ? '#333' : 'divider',
            bgcolor: isDarkMode ? '#23272b' : 'background.default'
          }}
        >
          <Typography variant="h6" fontWeight={600}>Notifications</Typography>
          <IconButton
            onClick={onClose}
            sx={{
              color: isDarkMode ? '#e5e7eb' : undefined,
              borderRadius: '50%',
              transition: 'background 0.2s',
              '&:hover': {
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                color: isDarkMode ? '#e5e7eb' : undefined
              }
            }}
          >
            <Close />
          </IconButton>
        </Box>

        <Box
          sx={{
            px: 2,
            py: 1,
            display: 'flex',
            gap: 1,
            justifyContent: 'flex-end',
            borderBottom: '1px solid',
            borderColor: isDarkMode ? '#333' : 'divider',
            bgcolor: isDarkMode ? '#23272b' : 'background.default'
          }}
        >
          <Button size="small" color="primary" variant="text" onClick={handleMarkAllAsRead}>
            Marquer tout comme lu
          </Button>
          <Button size="small" color="error" variant="text" onClick={handleDeleteAll}>
            Supprimer tout
          </Button>
        </Box>

        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            py: 1,
            px: 1,
            '&::-webkit-scrollbar': {
              width: '8px'
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: 'rgba(0,0,0,0.2)',
              borderRadius: '4px'
            }
          }}
        >
          {notifications.map((notification) => (
            <Box
              key={notification.id}
              sx={{
                p: 1.2,
                mb: 1,
                borderRadius: 2,
                border: '1px solid',
                cursor: 'pointer',
                bgcolor: notification.isRead
                  ? (isDarkMode ? '#23272b' : 'background.paper')
                  : (isDarkMode ? '#222a' : 'action.hover'),
                borderColor: isDarkMode ? '#333' : 'divider',
                '&:hover': {
                  bgcolor: isDarkMode ? '#333' : 'action.selected'
                }
              }}
            >
              <Box display="flex" alignItems="center" gap={1.5}>
                <Avatar sx={{ bgcolor: 'transparent' }}>{getNotificationIcon(notification.type)}</Avatar>
                <Box flex={1}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={notification.isRead ? 400 : 600}
                    color={isDarkMode ? '#e5e7eb' : 'text.primary'}
                  >
                    {notification.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    color={isDarkMode ? '#b0b3b8' : 'text.secondary'}
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: expandedId === notification.id ? 'unset' : 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                    onClick={() => setExpandedId(expandedId === notification.id ? null : notification.id)}
                  >
                    {notification.message}
                  </Typography>
                  <Typography variant="caption" color={isDarkMode ? '#555' : 'text.disabled'} mt={0.5}>
                    {formatDate(notification.createdAt)}
                  </Typography>
                </Box>
                <IconButton
                  onClick={(e) => handleMenuOpen(e, notification)}
                  sx={{
                    color: isDarkMode ? '#e5e7eb' : undefined,
                    borderRadius: '50%',
                    transition: 'background 0.2s',
                    '&:hover': {
                      backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                      color: isDarkMode ? '#e5e7eb' : undefined
                    }
                  }}
                >
                  <MoreVert fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <MenuItem onClick={handleMarkAsRead}>
            <ListItemIcon ><CheckCircle fontSize="small" /></ListItemIcon>
            <ListItemText>Marquer comme lu</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleDelete}>
            <ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon>
            <ListItemText sx={{ color: 'error.main' }}>Supprimer</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleViewDetails}>
            <ListItemIcon><ArrowForward fontSize="small" /></ListItemIcon>
            <ListItemText>Voir les détails</ListItemText>
          </MenuItem>
        </Menu>
      </Drawer>


      {/* DIALOG DETAILS */}
      <Dialog
        open={detailsOpen}
        onClose={handleCloseDetails}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Transition}
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 2,
            bgcolor: isDarkMode ? '#181a20' : 'background.paper',
            color: isDarkMode ? '#e5e7eb' : 'inherit',
          }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Détails de la notification</Typography>
          <IconButton
            onClick={onClose}
            sx={{
              color: isDarkMode ? '#e5e7eb' : undefined,
              borderRadius: '50%',
              transition: 'background 0.2s',
              '&:hover': {
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                color: isDarkMode ? '#e5e7eb' : undefined
              }
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent
          dividers
          sx={{
            borderTop: isDarkMode ? '1px solid #333' : undefined,
            borderBottom: isDarkMode ? '1px solid #333' : undefined
          }}
        >
          {selectedNotification && (
            <Box>
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Avatar sx={{ bgcolor: 'transparent' }}>{getNotificationIcon(selectedNotification.type)}</Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight={600}>{selectedNotification.title}</Typography>
                  <Typography variant="caption" color={isDarkMode ? '#b0b3b8' : 'text.secondary'}>{formatDate(selectedNotification.createdAt)}</Typography>
                </Box>
              </Box>
              <Divider sx={{ mb: 2, borderColor: isDarkMode ? '#333' : 'divider' }} />
              <Typography variant="body1" color={isDarkMode ? '#e5e7eb' : 'text.primary'} whiteSpace="pre-line">
                {selectedNotification.message}
              </Typography>
              <Box mt={3}>
                <Typography
                  variant="subtitle2"
                  gutterBottom
                  sx={{ color: isDarkMode ? '#b0b3b8' : 'text.secondary' }}
                >
                  Informations techniques
                </Typography>
                <Typography variant="body2">ID de notification : {selectedNotification.id}</Typography>
                <Typography variant="body2">Intervention : {selectedNotification.interventionId ?? '—'}</Typography>
                <Typography variant="body2">Zone : {selectedNotification.zoneId ?? '—'}</Typography>
                <Typography variant="body2">Organisation : {selectedNotification.organizationId ?? '—'}</Typography>
                <Typography variant="body2">Utilisateur concerné : {selectedNotification.userId ?? '—'}</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetails} color="primary">Fermer</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default NotificationModal;
