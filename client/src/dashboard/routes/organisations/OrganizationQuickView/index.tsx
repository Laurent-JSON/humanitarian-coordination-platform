import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  Divider, 
  IconButton,
  Avatar,
  Chip,
  Stack,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Box,
  useTheme
} from "@mui/material";
import { 
  Close, 
  Groups, 
  DateRange, 
  LocationOn, 
  Description, 
  Lock,
  Public,
  Business,
  LockReset 
} from "@mui/icons-material";

interface OrganizationQuickViewProps {
  open: boolean;
  onClose: () => void;
  organization: any;
  isDarkMode?: boolean;
}

const OrganizationQuickView = ({ open, onClose, organization, isDarkMode = false }: OrganizationQuickViewProps) => {
  const theme = useTheme();
  if (!organization) return null;

  const orgTypeMap = {
    COORDINATOR: "Coordinateur",
    IMPLEMENTER: "Opérateur",
    DONOR: "Bailleur", 
    GOVERNMENT: "Gouvernement",
    NGO: "ONG Internationale",
    UN_AGENCY: "Agence ONU",
    LOCAL: "Organisation Locale"
  };

  // Couleurs adaptées au dark mode
  const backgroundColor = isDarkMode ? theme.palette.grey[900] : theme.palette.background.paper;
  const textColor = isDarkMode ? theme.palette.grey[100] : theme.palette.text.primary;
  const secondaryTextColor = isDarkMode ? theme.palette.grey[400] : theme.palette.text.secondary;
  const dividerColor = isDarkMode ? theme.palette.divider : theme.palette.grey[200];

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      fullWidth 
      maxWidth="sm"
      PaperProps={{
        sx: {
          height: "80vh",
          bgcolor: backgroundColor,
          backgroundImage: 'none'
        }
      }}
    >
      <DialogTitle sx={{ 
        display: "flex", 
        alignItems: "center",
        bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100],
        color: textColor
      }}>
        <Avatar 
          src={organization.logoUrl}
          sx={{ 
            width: 40, 
            height: 40, 
            mr: 2,
            bgcolor: isDarkMode ? theme.palette.primary.dark : theme.palette.primary.main,
            color: '#fff'
          }}
        >
          {organization.name.charAt(0)}
        </Avatar>
        <Box flex={1}>
          <Typography variant="h6" noWrap color={textColor}>
            {organization.name}
          </Typography>
          <Typography variant="caption" color={secondaryTextColor}>
            {orgTypeMap[organization.type] || organization.type}
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: textColor }}>
          <Close />
        </IconButton>
      </DialogTitle>
      
      <Divider sx={{ borderColor: dividerColor }} />
      
      <DialogContent sx={{ 
        overflow: "hidden", 
        display: "flex", 
        flexDirection: "column",
        bgcolor: backgroundColor
      }}>
        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
          <Chip 
            icon={<Groups color="inherit" />}
            label={`${organization._count?.userProfiles || 0} membres`}
            variant="outlined"
            sx={{
              borderColor: dividerColor,
              color: textColor,
              bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100]
            }}
          />
          <Chip 
            icon={<DateRange color="inherit" />}
            label={`Créée le ${new Date(organization.createdAt).toLocaleDateString()}`}
            variant="outlined"
            sx={{
              borderColor: dividerColor,
              color: textColor,
              bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100]
            }}
          />
          <Chip 
            label={organization.status === "active" ? "Active" : "Inactive"}
            color={organization.status === "active" ? "success" : "error"}
            variant="outlined"
            sx={{
              borderColor: dividerColor,
              bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100]
            }}
          />
        </Stack>
        
        <Paper 
          variant="outlined" 
          sx={{ 
            p: 2, 
            mb: 3,
            bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.background.paper,
            borderColor: dividerColor
          }}
        >
          <Typography variant="subtitle2" gutterBottom color={textColor}>
            Description
          </Typography>
          <Typography variant="body2" color={secondaryTextColor}>
            {organization.description || "Aucune description fournie"}
          </Typography>
        </Paper>
        
        <List dense sx={{ flex: 1, overflow: "auto" }}>
          <ListItem sx={{ color: textColor }}>
            <ListItemIcon>
              <LocationOn color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Siège"
              primaryTypographyProps={{ color: textColor }}
              secondary={organization.address || "Non spécifié"}
              secondaryTypographyProps={{ color: secondaryTextColor }}
            />
          </ListItem>
          
          <ListItem sx={{ color: textColor }}>
            <ListItemIcon>
              <Lock color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Code d'accès"
              primaryTypographyProps={{ color: textColor }}
              secondary={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography variant="body2" fontFamily="monospace" color={textColor}>
                    {organization.codeAcces}
                  </Typography>
                  <IconButton size="small" sx={{ color: textColor }}>
                    <LockReset fontSize="small" />
                  </IconButton>
                </Box>
              }
            />
          </ListItem>
          
          <ListItem sx={{ color: textColor }}>
            <ListItemIcon>
              <Public color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Zone d'opération"
              primaryTypographyProps={{ color: textColor }}
              secondary="Mondiale"
              secondaryTypographyProps={{ color: secondaryTextColor }}
            />
          </ListItem>
          
          <ListItem sx={{ color: textColor }}>
            <ListItemIcon>
              <Business color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Projets en cours"
              primaryTypographyProps={{ color: textColor }}
              secondary={`${organization._count?.projects || 0} projets actifs`}
              secondaryTypographyProps={{ color: secondaryTextColor }}
            />
          </ListItem>
        </List>
      </DialogContent>
    </Dialog>
  );
};

export default OrganizationQuickView;
