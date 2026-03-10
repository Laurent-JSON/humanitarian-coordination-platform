import { DisplayOption, Gantt, ViewMode } from "gantt-task-react";
import "gantt-task-react/dist/index.css";
import React, { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "../../../redux";
import { useProjectApi } from "../../../state/axiosApi";
import { Project } from "../../../state/api";
import Header from "../../../components/dashboard/Header";

type TaskTypeItems = "task" | "milestone" | "project";

const Timeline = () => {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const { getProjects } = useProjectApi(); 
  const [projects, setProjects] = useState<Project[]>([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const [displayOptions, setDisplayOptions] = useState<DisplayOption>({
    viewMode: ViewMode.Month,
    locale: "en-US",
  });

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoading(true);
        const data = await getProjects({ all: true });
        setProjects(data);
      } catch (error) {
        console.error("Error fetching projects:", error);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const ganttTasks = useMemo(() => {
    return (
      projects?.map((project) => ({
        start: new Date(project.startDate as string),
        end: new Date(project.endDate as string),
        name: project.title,
        id: `Project-${project.id}`,
        type: "project" as TaskTypeItems,
        progress: 50,
        isDisabled: false,
      })) || []
    );
  }, [projects]);

  const handleViewModeChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setDisplayOptions((prev) => ({
      ...prev,
      viewMode: event.target.value as ViewMode,
    }));
  };

  if (isLoading) return <div>Chargement...</div>;
  if (isError || !projects)
    return <div>Une erreur est survenue lors de la récupération des projets</div>;

  return (
    <div className="max-w-full p-8">
      <header className="mb-4 flex items-center justify-between">
        <Header name="Chronologie des Projets" />
        <div className="relative inline-block w-64">
          <select
            className="focus:shadow-outline block w-full appearance-none rounded border border-gray-400 bg-white px-4 py-2 pr-8 leading-tight shadow hover:border-gray-500 focus:outline-none dark:border-dark-secondary dark:bg-dark-secondary dark:text-white"
            value={displayOptions.viewMode}
            onChange={handleViewModeChange}
          >
            <option value={ViewMode.Day}>Jour</option>
            <option value={ViewMode.Week}>Semaine</option>
            <option value={ViewMode.Month}>Mois</option>
          </select>
        </div>
      </header>

      <div className="overflow-hidden rounded-md bg-white shadow dark:bg-dark-secondary dark:text-white">
        <div className="timeline">
          <Gantt
            tasks={ganttTasks}
            {...displayOptions}
            columnWidth={displayOptions.viewMode === ViewMode.Month ? 150 : 100}
            listCellWidth="100px"
            projectBackgroundColor={isDarkMode ? "#101214" : "#1f2937"}
            projectProgressColor={isDarkMode ? "#1f2937" : "#aeb8c2"}
            projectProgressSelectedColor={isDarkMode ? "#000" : "#9ba1a6"}
          />
        </div>
      </div>
    </div>
  );
};

export default Timeline;

// import { DisplayOption, Gantt, ViewMode } from "gantt-task-react";
// import "gantt-task-react/dist/index.css";
// import React, { useEffect, useMemo, useState } from "react";
// import { useAppSelector } from "../../../redux";
// import { useProjectApi } from "../../../state/axiosApi";
// import { Project } from "../../../state/api";
// import Header from "../../../components/dashboard/Header";

// type TaskTypeItems = "task" | "milestone" | "project";

// const Timeline = () => {
//   const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
//   const { getProjects } = useProjectApi(); 
//   const [projects, setProjects] = useState<Project[]>([]); 
//   const [isLoading, setIsLoading] = useState(true);
//   const [isError, setIsError] = useState(false);

//   const [displayOptions, setDisplayOptions] = useState<DisplayOption>({
//     viewMode: ViewMode.Month,
//     locale: "en-US",
//   });

//   useEffect(() => {
//     const fetchProjects = async () => {
//       try {
//         setIsLoading(true);
//         const data = await getProjects({ all: true });
//         setProjects(data);
//       } catch (error) {
//         console.error("Error fetching projects:", error);
//         setIsError(true);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchProjects();
//   }, []);

//   const ganttTasks = useMemo(() => {
//     return (
//       projects?.map((project) => ({
//         start: new Date(project.startDate as string),
//         end: new Date(project.endDate as string),
//         name: project.title,
//         id: `Project-${project.id}`,
//         type: "project" as TaskTypeItems,
//         progress: 50,
//         isDisabled: false,
//       })) || []
//     );
//   }, [projects]);

//   const handleViewModeChange = (
//     event: React.ChangeEvent<HTMLSelectElement>,
//   ) => {
//     setDisplayOptions((prev) => ({
//       ...prev,
//       viewMode: event.target.value as ViewMode,
//     }));
//   };

//   if (isLoading) return <div>Loading...</div>;
//   if (isError || !projects)
//     return <div>An error occurred while fetching projects</div>;

//   return (
//     <div className="max-w-full p-8">
//       <header className="mb-4 flex items-center justify-between">
//         <Header name="Projects Timeline" />
//         <div className="relative inline-block w-64">
//           <select
//             className="focus:shadow-outline block w-full appearance-none rounded border border-gray-400 bg-white px-4 py-2 pr-8 leading-tight shadow hover:border-gray-500 focus:outline-none dark:border-dark-secondary dark:bg-dark-secondary dark:text-white"
//             value={displayOptions.viewMode}
//             onChange={handleViewModeChange}
//           >
//             <option value={ViewMode.Day}>Day</option>
//             <option value={ViewMode.Week}>Week</option>
//             <option value={ViewMode.Month}>Month</option>
//           </select>
//         </div>
//       </header>

//       <div className="overflow-hidden rounded-md bg-white shadow dark:bg-dark-secondary dark:text-white">
//         <div className="timeline">
//           <Gantt
//             tasks={ganttTasks}
//             {...displayOptions}
//             columnWidth={displayOptions.viewMode === ViewMode.Month ? 150 : 100}
//             listCellWidth="100px"
//             projectBackgroundColor={isDarkMode ? "#101214" : "#1f2937"}
//             projectProgressColor={isDarkMode ? "#1f2937" : "#aeb8c2"}
//             projectProgressSelectedColor={isDarkMode ? "#000" : "#9ba1a6"}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Timeline;


