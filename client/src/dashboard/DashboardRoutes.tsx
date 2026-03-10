import { Routes, Route } from "react-router-dom";
import RequireAuth from "../components/auth/RequireAuth";
import DashboardShell from "./Layout";
import Home from "./routes/home/Home";
import NotFoundPage from "./routes/notFoundPage/NotFoundPage";
import Organisation from "./routes/organisations";
import Project from "./routes/projects";

import Emergency from "./routes/priority/emergency";
import Critical from "./routes/priority/critical";
import High from "./routes/priority/high";
import Medium from "./routes/priority/medium";
import Low from "./routes/priority/low";
import Timeline from "./routes/timeline";
import Users from "./routes/users";
import Profile from "./routes/profile";

export default function DashboardRoutes() {
  return (
    <DashboardShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/users" element={<Users />} />
        <Route path="/profile" element={<Profile />} />

        <Route element={<RequireAuth allowedRoles={[3000, 7000]} />}>
          <Route path="/projects/:id" element={<Project />} />
          {/* Routes pour priorités */}
          <Route path="/priority/emergency" element={<Emergency />} />
          <Route path="/priority/critical" element={<Critical />} />
          <Route path="/priority/high" element={<High />} />
          <Route path="/priority/medium" element={<Medium />} />
          <Route path="/priority/low" element={<Low />} />
        </Route>

        <Route element={<RequireAuth allowedRoles={[4500]} />}>
          <Route path="/organizations" element={<Organisation />} />
        </Route>

        <Route path="/*" element={<NotFoundPage />} />
      </Routes>
    </DashboardShell>
  );
}


// import { Routes, Route } from "react-router-dom";
// import RequireAuth from "../components/auth/RequireAuth";
// import DashboardShell from "./Layout";
// import Home from "./routes/home/Home";
// import NotFoundPage from "./routes/notFoundPage/NotFoundPage";
// import Organisation from "./routes/organisations";
// import Project from "./routes/projects";

// export default function DashboardRoutes() {
//   return (
//     <DashboardShell>
//       <Routes>
//         <Route path="/" element={<Home />} />
//         <Route path="/projects/:id" element={<Project />} />
//         <Route path="/priority/:priorityLevel" element={<Project />} />
//         <Route element={<RequireAuth allowedRoles={[4500]} />}>
//           <Route path="/organizations" element={<Organisation />} />
//         </Route>
//         <Route path="/*" element={<NotFoundPage />} />
//         {/* <Route path="settings" element={<Settings />} /> */}
//       </Routes>
//     </DashboardShell>
//   );
// }

