import { useAppSelector } from "../../../../../redux";
import { useEffect, useState, useMemo } from "react";
import { DisplayOption, Gantt, ViewMode } from "gantt-task-react";
import "gantt-task-react/dist/index.css";
import { Intervention as InterventionType } from "../../../../../state/api";
import { useInterventionApi } from "../../../../../state/axiosApi";
import EmptyState from "../../../../../components/common/EmptyState";

type Props = {
  id: string;
  setIsModalNewInterventionOpen: (isOpen: boolean) => void;
  onEmptyState: (isEmpty: boolean) => void; // Nouvelle prop
};

type TaskTypeItems = "task" | "milestone" | "project";

const Timeline = ({ id, setIsModalNewInterventionOpen, onEmptyState }: Props) => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [interventions, setInterventions] = useState<InterventionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getInterventions } = useInterventionApi();

  const [displayOptions, setDisplayOptions] = useState<DisplayOption>({
    viewMode: ViewMode.Month,
    locale: "en-US",
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const data = await getInterventions(Number(id), {
          signal: controller.signal,
        });
        setInterventions(data);
        setError(null);
        // Notification au parent
        onEmptyState(data.length === 0 || !hasValidDates(data));
      } catch (err: any) {
        if (err.name !== "CanceledError") {
          console.error(err);
          setError("An error occurred while fetching tasks");
          onEmptyState(false);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [id, getInterventions, onEmptyState]);

  const hasValidDates = (data: InterventionType[]) => {
    return data.some(intervention => 
      intervention?.startDate && 
      intervention?.endDate &&
      !isNaN(new Date(intervention.startDate).getTime()) &&
      !isNaN(new Date(intervention.endDate).getTime())
    );
  };

  const ganttTasks = useMemo(() => {
    return interventions
      .filter(intervention => 
        intervention?.startDate && 
        intervention?.endDate &&
        !isNaN(new Date(intervention.startDate).getTime()) &&
        !isNaN(new Date(intervention.endDate).getTime())
      )
      .map((intervention) => ({
        start: new Date(intervention.startDate),
        end: new Date(intervention.endDate),
        name: intervention.title,
        id: `Task-${intervention.id}`,
        type: "task" as TaskTypeItems,
        progress: intervention.points ? (intervention.points / 10) * 100 : 0,
        isDisabled: false,
        styles: {
          backgroundColor: isDarkMode ? "#101214" : "#aeb8c2",
          backgroundSelectedColor: isDarkMode ? "#000" : "#9ba1a6",
        },
      }));
  }, [interventions, isDarkMode]);

  const handleViewModeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setDisplayOptions((prev) => ({
      ...prev,
      viewMode: event.target.value as ViewMode,
    }));
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="px-4 xl:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 py-5">
        <h1 className="me-2 text-lg font-bold dark:text-white">
          Project Tasks Timeline
        </h1>
        <div className="relative inline-block w-64">
          <select
            className="focus:shadow-outline block w-full appearance-none rounded border border-gray-400 bg-white px-4 py-2 pr-8 leading-tight shadow hover:border-gray-500 focus:outline-none dark:border-dark-secondary dark:bg-dark-secondary dark:text-white"
            value={displayOptions.viewMode}
            onChange={handleViewModeChange}
          >
            <option value={ViewMode.Day}>Day</option>
            <option value={ViewMode.Week}>Week</option>
            <option value={ViewMode.Month}>Month</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-md bg-white shadow dark:bg-dark-secondary dark:text-white">
        {ganttTasks.length > 0 ? (
          <>
            <div className="timeline">
              <Gantt
                tasks={ganttTasks}
                {...displayOptions}
                columnWidth={displayOptions.viewMode === ViewMode.Month ? 150 : 100}
                listCellWidth="100px"
              />
            </div>
            <div className="px-4 pb-5 pt-1">
              <button
                className="flex items-center rounded bg-blue-primary px-3 py-2 text-white hover:bg-blue-600"
                onClick={() => setIsModalNewInterventionOpen(true)}
              >
                Add New Task
              </button>
            </div>
          </>
        ) : (
          <div className="p-8">
            <EmptyState
              title="Aucune tâche valide"
              description="Aucune intervention avec des dates valides n'a été trouvée"
              action={
                <button
                  className="flex items-center rounded bg-blue-primary px-3 py-2 text-white hover:bg-blue-600"
                  onClick={() => setIsModalNewInterventionOpen(true)}
                >
                  Créer une tâche
                </button>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Timeline;
