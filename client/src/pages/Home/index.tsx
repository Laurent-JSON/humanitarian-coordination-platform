import { Box, Typography, Button } from "@mui/material";

const FeatureCard = ({ title, description, color, onClick }: { title: string; description: string; color: string; onClick?: () => void }) => (
  <Box
    onClick={onClick}
    sx={{
      p: 3,
      cursor: onClick ? "pointer" : "default",
      minWidth: 220,
      maxWidth: 260,
      borderRadius: "50% 20% 50% 20%",
      background: color,
      color: "#fff",
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
      "&:hover": {
        transform: "translateY(-8px) scale(1.03)",
        boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
      },
    }}
  >
    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, fontSize: "1rem" }}>
      {title}
    </Typography>
    <Typography variant="body2" sx={{ opacity: 0.9, mb: 1.5, fontSize: "0.85rem" }}>
      {description}
    </Typography>
    {onClick && (
      <Button
        variant="contained"
        sx={{
          bgcolor: "#fff",
          color: "#000",
          px: 2.5,
          py: 0.8,
          borderRadius: 4,
          fontSize: "0.85rem",
          "&:hover": { bgcolor: "#f3f4f6" },
        }}
      >
        Accéder
      </Button>
    )}
  </Box>
);

const LandingPage = () => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        px: 4,
        py: 6,
      }}
    >
      {/* Hero */}
      <Box sx={{ textAlign: "center", maxWidth: 700, mb: 8 }}>
        <Typography
          variant="h2"
          sx={{
            fontWeight: 800,
            mb: 2,
            fontSize: { xs: "2rem", md: "3rem" },
            lineHeight: 1.1,
            color: "#111827",
          }}
        >
          Coordonnez les interventions humanitaires en Ituri
        </Typography>
        <Typography sx={{ fontSize: "1rem", color: "#4b5563", mb: 4, lineHeight: 1.4 }}>
          Centralisez et suivez les projets humanitaires sur le terrain. Une plateforme pensée pour la collaboration entre organisations.
        </Typography>
        <Button
          variant="contained"
          sx={{
            px: 5,
            py: 1.3,
            fontSize: "0.95rem",
            bgcolor: "#3b82f6",
            "&:hover": { bgcolor: "#2563eb" },
          }}
          href="/auth"
        >
          Commencer maintenant
        </Button>
      </Box>

      {/* Features */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 4,
          justifyContent: "center",
          mb: 6,
        }}
      >
        <FeatureCard
          title="Gestion des projets"
          description="Planifiez et suivez vos projets facilement."
          color="#3b82f6"
          onClick={() => window.location.href = "/dashboard"}
        />
        <FeatureCard
          title="Coordination"
          description="Travaillez de manière collaborative."
          color="#10b981"
          onClick={() => window.location.href = "/coordination"}
        />
        <FeatureCard
          title="Accès simplifié"
          description="Connectez-vous et explorez la plateforme."
          color="#f59e0b"
          onClick={() => window.location.href = "/auth"}
        />
      </Box>

      {/* Footer */}
      <Typography sx={{ color: "#6b7280", fontSize: "0.8rem" }}>
        © 2026 AidMapper. Tous droits réservés.
      </Typography>
    </Box>
  );
};

export default LandingPage;
