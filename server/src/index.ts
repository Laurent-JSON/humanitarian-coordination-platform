import express from "express";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from 'cookie-parser';

/* ROUTE IMPORTS */
import devToolsRoutes from "./routes/devToolsRoutes";
import projectRoutes from "./routes/projectRoutes";
import interventionRoutes from "./routes/interventionRoutes";
import indicatorRoutes from "./routes/indicatorRoutes";
import zoneRoutes from "./routes/zoneRoutes";
import userRoutes from "./routes/userRoutes";
import organizationRoutes from "./routes/organizationRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import authRoutes from "./routes/authRoutes";
import { authenticateToken } from "./middlewares/authMiddleware";
import corsOptions from "./config/corsOptions";
import credentials from "./middlewares/credentialsMiddleware";

/* CONFIGURATIONS */
dotenv.config();
const app = express();
const port = Number(process.env.PORT) || 8080;

// Middlewares
app.use(express.json());
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("common"));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(credentials);
app.use(cors(corsOptions));
app.use(cookieParser());
// Middleware pour servir des fichiers statiques, tels que des images,
// depuis le répertoire 'public' vers l'application front-end
app.use(express.static("public"));

/* ROUTES NON PROTÉGÉES */
app.get("/", (req, res) => {
  res.json({ status: 'success', message: `Server running on port ${port}`});
});

// Routes de développement (non protégées)
app.use("/dev", devToolsRoutes);

// Routes d'authentification (non protégées)
app.use("/auth", authRoutes);

/* MIDDLEWARE D'AUTHENTIFICATION */
app.use(authenticateToken);

/* ROUTES PROTÉGÉES (nécessitent un token valide) */
app.use("/users", userRoutes);
app.use("/projects", projectRoutes);
app.use("/interventions", interventionRoutes);
app.use("/indicators", indicatorRoutes);
app.use("/zones", zoneRoutes);
app.use("/organizations", organizationRoutes);
app.use("/notifications", notificationRoutes);

/* SERVER */
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
