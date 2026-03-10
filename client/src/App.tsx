import { Navigate, Route, Routes } from "react-router-dom";
import DashboardRoutes from "./dashboard/DashboardRoutes";
import PersistLogin from "./components/auth/PersistLogin";
import RequireAuth from "./components/auth/RequireAuth";
import AuthentificationPage from "./pages/authentification";
import Unauthorized from "./pages/errors/Unauthorized";
import NotFound from "./pages/errors/NotFound";
import CoordinationDashboard from "./pages/CoordinationDashboard";
import LandingPage from "./pages/Home";
import CompleteProfile from "./pages/authentification/CompleteProfile";


function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      {/* <Route path="/auth/status" element={<TestComponent />} /> */}
      <Route path="/auth/signin" element={<AuthentificationPage />} />
      <Route path="/auth/unauthorized" element={<Unauthorized />} />
      <Route path="/auth/*" element={<Navigate to="/auth/signin" />} />
      <Route path="/auth/verify-email" element={<CompleteProfile />} />
      <Route path="/*" element={<NotFound />} />

      {/* Protected Dashboard Routes (accessible only to a role) */}
      <Route element={<PersistLogin />}>
        <Route element={<RequireAuth allowedRoles={[3000, 4500, 7000, 4092]} />}>
          <Route path="/coordination/" element={<CoordinationDashboard />} />
        </Route>
        <Route element={<RequireAuth allowedRoles={[3000, 4500, 7000]} />}>
          <Route path="/dashboard/*" element={<DashboardRoutes />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;

