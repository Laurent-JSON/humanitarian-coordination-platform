import { useEffect, useState } from "react";
import { useAppSelector } from "../../../../../redux";
import Header from "../../../../../components/dashboard/Header";
import { dataGridClassNames, dataGridSxStyles } from "../../../../../lib/utils";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { Intervention as InterventionType } from "../../../../../state/api";
import { useInterventionApi } from "../../../../../state/axiosApi";
import { formatFrenchDate } from "../../../../../utils/dateFormatter";

type Props = {
  id: string;
  setIsModalNewInterventionOpen: (isOpen: boolean) => void;
  onEmptyState: (isEmpty: boolean) => void;
}

const columns: GridColDef[] = [
  {
    field: "title",
    headerName: "Title",
    width: 100,
  },
  {
    field: "description",
    headerName: "Description",
    width: 200,
  },
  {
    field: "status",
    headerName: "Status",
    width: 130,
    renderCell: (params) => {
      // Correspondance des valeurs avec les nouveaux labels
      const statusLabels: Record<string, string> = {
        planned: "Planifié",
        ongoing: "En cours",
        under_review: "En validation",
        completed: "Terminée"
      };

      // On utilise le label traduit ou la valeur originale si non trouvée
      const displayValue = statusLabels[params.value] || params.value;

      return (
        <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
          {displayValue}
        </span>
      );
    },
  },
  {
    field: "priorityLevel",
    headerName: "Priority",
    width: 75,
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
  {
    field: "tags",
    headerName: "Tags",
    width: 130,
    renderCell: (params) => {
      if (params.value === null || params.value === undefined || params.value.trim() === '') {
        return (
          <span className="text-gray-400 italic text-xs">
            Aucun tag
          </span>
        );
      }
      return params.value; // Affiche la chaîne telle quelle (séparée par virgul  
    },
  },
  {
    field: "startDate",
    headerName: "Start Date",
    width: 130,
    renderCell: (params) => formatFrenchDate(params.value),
  },
  {
    field: "endDate",
    headerName: "Due Date",
    width: 130,
    renderCell: (params) => formatFrenchDate(params.value),
  },
  {
    field: "zone",
    headerName: "Zone d'intervention",
    width: 150,
    renderCell: (params) => params.value?.name || "Non spécifiée",
  },
  {
    field: "needs",
    headerName: "Besoins",
    width: 150,
    renderCell: (params) => {
      if (params.value === null || params.value === undefined || params.value.trim() === '') {
        return (
          <span className="text-gray-400 italic text-xs">
            Aucun besoin spécifié
          </span>
        );
      }
      return params.value;
    },
  },
];

const TableView = ({ id, setIsModalNewInterventionOpen, onEmptyState }: Props) => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [interventions, setInterventions] = useState<InterventionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getInterventions } = useInterventionApi();

  const searchQuery = useAppSelector((state) =>
    state.global.interventionSearchQuery?.toLowerCase() ?? ""
  );

  const filteredInterventions = searchQuery
    ? interventions.filter((i) =>
        i.title.toLowerCase().includes(searchQuery) ||
        i.description?.toLowerCase().includes(searchQuery)
      )
    : interventions;

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const data = await getInterventions(Number(id), {
          signal: controller.signal,
        });
        setInterventions(data);
        setError(null);
        onEmptyState(data.length === 0); // Pas de vérification if(onEmptyState) car obligatoire
      } catch (err: any) {
        if (err.name !== "CanceledError") {
          console.error(err);
          setError("An error occurred while fetching interventions");
          onEmptyState(false); // En cas d'erreur, on considère non vide
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [ id, getInterventions, onEmptyState ]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="h-[540px] w-full px-4 pb-8 xl:px-6">
      <div className="pt-5">
        <Header
          name="Table"
          buttonComponent={
            <button
              className="flex items-center rounded bg-blue-primary px-3 py-2 text-white hover:bg-blue-600"
              onClick={() => setIsModalNewInterventionOpen(true)}
            >
              Add Task
            </button>
          }
          isSmallText
        />
      </div>
      <DataGrid
        rows={filteredInterventions || []}
        columns={columns}
        className={dataGridClassNames}
        sx={dataGridSxStyles(isDarkMode)}
      />
    </div>
  );
};

export default TableView;

