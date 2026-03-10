import {
  PriorityLevel,
  Project,
  Intervention,
} from "../../../state/api";
import { useAppSelector } from "../../../redux";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import Header from "../../../components/dashboard/Header";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dataGridClassNames, dataGridSxStyles } from "../../../lib/utils";
import { useProjectApi, useInterventionApi } from "../../../state/axiosApi";
import { useEffect, useState } from "react";
import { formatFrenchDate } from "../../../utils/dateFormatter";
import useAuth from "../../../hooks/useAuth";

const taskColumns: GridColDef[] = [
  { field: "title", headerName: "Intitulé de l'intervention", width: 200 },
  {
    field: "status",
    headerName: "Statut",
    width: 150,
    renderCell: (params) => {
      const priorityLabels: Record<string, string> = {
        planned: "Planifié",
        ongoing: "En cours",
        under_review: "En validation",
        completed: "Terminée"
      };

      // On utilise le label traduit ou la valeur originale si non trouvée
      return priorityLabels[params.value] || params.value;
    },
  },
  {
    field: "priorityLevel",
    headerName: "Niveau d'urgence",
    width: 150,
    renderCell: (params) => {
      // Correspondance des valeurs de priorité avec les libellés français
      const priorityLabels: Record<string, string> = {
        emergency: "Urgence",
        critical: "Critique",
        high: "Élevée",
        medium: "Moyenne",
        low: "Basse"
      };

      // On utilise le label traduit ou la valeur originale si non trouvée
      return priorityLabels[params.value] || params.value;
    },
  },
  { field: "endDate", headerName: "Échéance", width: 150, renderCell: (params) => formatFrenchDate(params.value), },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const Home = () => {
  // @ts-ignore
  const { auth: { role } } = useAuth();
  const { getProjects } = useProjectApi();
  const { getInterventions } = useInterventionApi();
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [projectsData, interventionsData] = await Promise.all([
          getProjects({ all: role === 4500 }),
          getInterventions(undefined, { all: role === 4500 })
        ]);
        setProjects(projectsData);
        setInterventions(interventionsData);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [role]);

  if (loading) return <div>Loading..</div>;
  if (error || !interventions || !projects) return <div>Error fetching data</div>;

  const priorityCount = interventions.reduce(
    (acc: Record<string, number>, intervention: Intervention) => {
      const { priorityLevel } = intervention;
      acc[priorityLevel as PriorityLevel] = (acc[priorityLevel as PriorityLevel] || 0) + 1;
      return acc;
    },
    {},
  );

  const interventionDistribution = Object.keys(priorityCount).map((key) => ({
    name: key,
    count: priorityCount[key],
  }));

  const now = new Date();

  const statusCount = projects.reduce(
    (acc: Record<string, number>, project: Project) => {
      let status: string;

      if (project.startDate && new Date(project.startDate) > now) {
        status = "À venir";
      } else if (project.stats?.isActive) {
        status = "En cours";
      } else {
        status = "Terminé";
      }

      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    {},
  );



  const projectStatus = Object.keys(statusCount).map((key) => ({
    name: key,
    count: statusCount[key],
  }));

  const chartColors = isDarkMode
    ? {
        bar: "#8884d8",
        barGrid: "#303030",
        pieFill: "#4A90E2",
        text: "#FFFFFF",
      }
    : {
        bar: "#8884d8",
        barGrid: "#E0E0E0",
        pieFill: "#82ca9d",
        text: "#000000",
      };

  return (
    <div className="container h-full w-[100%] bg-gray-100 bg-transparent p-8">
      <Header name="Project Management Dashboard" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h3 className="mb-4 text-lg font-semibold dark:text-white">
            Répartition des interventions par urgence
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={interventionDistribution}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={chartColors.barGrid}
              />
              <XAxis dataKey="name" stroke={chartColors.text} />
              <YAxis stroke={chartColors.text} />
              <Tooltip
                contentStyle={{
                  width: "min-content",
                  height: "min-content",
                }}
              />
              <Legend />
              <Bar dataKey="count" fill={chartColors.bar} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h3 className="mb-4 text-lg font-semibold dark:text-white">
            Statut des missions
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie dataKey="count" data={projectStatus} fill="#82ca9d" label>
                {projectStatus.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary md:col-span-2">
          <h3 className="mb-4 text-lg font-semibold dark:text-white">
            {role === 4500 ? "Interventions humanitaires" : "Vos interventions"}
          </h3>
          <div style={{ height: 400, width: "100%" }}>
            <DataGrid
              rows={interventions}
              columns={taskColumns}
              checkboxSelection
              loading={loading}
              getRowClassName={() => "data-grid-row"}
              getCellClassName={() => "data-grid-cell"}
              className={dataGridClassNames}
              sx={dataGridSxStyles(isDarkMode)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
