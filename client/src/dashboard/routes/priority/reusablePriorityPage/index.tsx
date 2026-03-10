import { useState, useEffect } from "react";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { Intervention, PriorityLevel } from "../../../../state/api";
import { useAppSelector } from "../../../../redux";
import { useInterventionApi } from "../../../../state/axiosApi";
import ModalNewIntervention from "../../../../components/dashboard/ModalNewIntervention";
import Header from "../../../../components/dashboard/Header";
import InterventionCard from "../../../../components/dashboard/InterventionCard";
import { dataGridClassNames, dataGridSxStyles } from "../../../../lib/utils";
import { formatFrenchDate } from "../../../../utils/dateFormatter";
import EmptyState from "../../../../components/common/EmptyState";

type Props = {
  priority: PriorityLevel;
};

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
    renderCell: (params) => (
      <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
        {params.value}
      </span>
    ),
  },
  {
    field: "priorityLevel",
    headerName: "Priority",
    width: 75,
  },
  {
    field: "tags",
    headerName: "Tags",
    width: 130,
    renderCell: (params) => {
      const tags = params.value as string[] | undefined;
      // return tags && tags.length > 0 ? tags.join(", ") : "No tags specified";
      return tags && tags.length > 0 ? tags : "No tags specified";
    },
    // renderCell: (params) => params.value,
  },
  {
    field: "startDate",
    headerName: "Start Date",
    width: 130,
    renderCell: (params) => formatFrenchDate(params.value),
  },
  {
    field: "endDate",
    headerName: "End Date",
    width: 130,
    renderCell: (params) => formatFrenchDate(params.value),
  },
  {
    field: "project",
    headerName: "Project",
    width: 200,
    renderCell: (params) => params.value?.title || "Unknown",
  },
  {
    field: "zone",
    headerName: "Zone",
    width: 150,
    renderCell: (params) => params.value?.name || "Unknown",
  },
];

const ReusablePriorityPage = ({ priority }: Props) => {
  const [view, setView] = useState("list");
  const [isModalNewInterventionOpen, setIsModalNewInterventionOpen] =
    useState(false);
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const { getInterventionsByPriority } = useInterventionApi();
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

useEffect(() => {
  const controller = new AbortController();
  setIsLoading(true);
  setIsError(false);

  getInterventionsByPriority(priority, { signal: controller.signal })
    .then((data) => setInterventions(data))
    .catch((err) => {
      if (err.name !== "CanceledError") {
        console.error("Error fetching interventions:", err);
        setIsError(true);
      }
    })
    .finally(() => setIsLoading(false));

  return () => controller.abort();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [priority]);

  if (isError) return <div>Error fetching interventions</div>;

  return (
    <div className="m-5 p-4">
      <ModalNewIntervention
        isOpen={isModalNewInterventionOpen}
        onClose={() => setIsModalNewInterventionOpen(false)}
      />
      <Header
        name="Priority Page"
        buttonComponent={
          <button
            className="mr-3 rounded bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700"
            onClick={() => setIsModalNewInterventionOpen(true)}
          >
            Add Intervention
          </button>
        }
      />
<div className="mb-4 flex justify-start">
  <button
    className={`px-4 py-2 rounded-l ${
      view === "list"
        ? isDarkMode
          ? "bg-gray-600 text-white"
          : "bg-gray-300 text-black"
        : isDarkMode
        ? "bg-gray-800 text-white"
        : "bg-white text-black"
    }`}
    onClick={() => setView("list")}
  >
    List
  </button>
  <button
    className={`px-4 py-2 rounded-l ${
      view === "table"
        ? isDarkMode
          ? "bg-gray-600 text-white"
          : "bg-gray-300 text-black"
        : isDarkMode
        ? "bg-gray-800 text-white"
        : "bg-white text-black"
    }`}
    onClick={() => setView("table")}
  >
    Table
  </button>
</div>
{isLoading ? (
  <div>Loading interventions...</div>
) : interventions.length === 0 ? (
  <EmptyState
    title="No interventions"
    description="There are no interventions for this priority."
  />
) : view === "list" ? (
  <div className="grid grid-cols-1 gap-4">
    {interventions.map((intervention) => (
      <InterventionCard key={intervention.id} intervention={intervention} />
    ))}
  </div>
) : (
  view === "table" && (
    <div className="z-0 w-full">
      <DataGrid
        rows={interventions}
        columns={columns}
        checkboxSelection
        getRowId={(row) => row.id}
        className={dataGridClassNames}
        sx={dataGridSxStyles(isDarkMode)}
      />
    </div>
  )
)}

      {/* {isLoading ? (
        <div>Loading interventions...</div>
      ) : view === "list" ? (
        <div className="grid grid-cols-1 gap-4">
          {interventions?.map((intervention) => (
            <InterventionCard key={intervention.id} intervention={intervention} />
          ))}
        </div>
      ) : (
        view === "table" &&
        interventions && (
          <div className="z-0 w-full">
            <DataGrid
              rows={interventions}
              columns={columns}
              checkboxSelection
              getRowId={(row) => row.id}
              className={dataGridClassNames}
              sx={dataGridSxStyles(isDarkMode)}
            />
          </div>
        )
      )} */}
    </div>
  );
};

export default ReusablePriorityPage;
