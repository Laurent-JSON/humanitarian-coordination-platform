import { useAppSelector } from "../../../redux";
import { Box, Typography } from "@mui/material";
import emptyOrgIconUrl from "../../../assets/illustrations/empty-org.svg?url";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

const EmptyState = ({ title, description, action, icon }: EmptyStateProps) => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        p: 4,
        gap: 2,
        backgroundColor: isDarkMode ? 'bg-dark-bg' : 'transparent',
        borderRadius: 1
      }}
    >
      {icon || (
        <Box
          component="img"
          src={emptyOrgIconUrl}
          alt=""
          sx={{
            width: 150,
            height: 150,
            opacity: 0.7,
            mb: 2,
            filter: isDarkMode ? 'brightness(0.8)' : 'none'
          }}
        />
      )}

      <Typography variant="h6" fontWeight="medium" sx={{ color: isDarkMode ? '#e0e0e0' : 'inherit' }}>
        {title}
      </Typography>

      <Typography variant="body2" sx={{ 
        maxWidth: 400,
        color: isDarkMode ? '#b0b0b0' : 'text.secondary'
      }}>
        {description}
      </Typography>

      {action && <Box sx={{ mt: 3 }}>{action}</Box>}
    </Box>
  );
};

export default EmptyState;
