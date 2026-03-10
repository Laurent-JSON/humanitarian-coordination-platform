import { useEffect, useState, useRef } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Divider } from "@mui/material";
import { Intervention as InterventionType } from "../../../../../state/api";
import { EllipsisVertical, MessageSquareMore, Plus, Pencil, Trash2, Info, Archive } from "lucide-react";
import { format } from "date-fns";
import { useAppSelector } from "../../../../../redux";
import { useInterventionApi } from "../../../../../state/axiosApi";
import { useToast } from "../../../../../components/common/toast";
import ModalEditIntervention from "../../../../../components/dashboard/ModalEditIntervention";
import ModalInterventionDetails from "../../../../../components/dashboard/ModalInterventionDetails";
import ModalConfirmDelete from "../../../../../components/dashboard/ModalConfirmDelete";
import NotificationsModal from "../../../../../components/dashboard/NotificationsModal";

type BoardProps = {
  id: string;
  setIsModalNewInterventionOpen: (isOpen: boolean) => void;
  onEmptyState: (isEmpty: boolean) => void;
};

const interventionStatus = ["planned", "ongoing", "under_review", "completed"];

const statusLabels: Record<string, string> = {
  planned: "Planifié",
  ongoing: "En cours",
  under_review: "En validation",
  completed: "Terminée",
};

const BoardView = ({ id, setIsModalNewInterventionOpen, onEmptyState }: BoardProps) => {
  const [interventions, setInterventions] = useState<InterventionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getInterventions, updateInterventionStatus } = useInterventionApi();
  const toast = useToast();

  const searchQuery = useAppSelector((state) =>
    state.global.interventionSearchQuery?.toLowerCase() ?? ""
  );
  
  const filteredActivities = searchQuery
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
        console.log(data.length);
        
      } catch (err: any) {
        if (err.name !== "CanceledError") {
          console.error(err);
          setError(err.response.data.message || "An error occurred while fetching interventions");
          onEmptyState(false); // En cas d'erreur, on considère non vide
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [ id, getInterventions, onEmptyState ]);
  

  const moveIntervention = async (interventionId: number, toStatus: string) => {
    try {
      const updated = await updateInterventionStatus(interventionId, toStatus);
      setInterventions((prev) =>
        prev.map((i) => (i.id === updated.id ? updated : i))
      );
    } catch (err: any) {
      console.error("Failed to move intervention", err);
      if (err.response.status !== 500) {
        toast.open(err.response?.data?.message || "Échec de la mise à jour...", "error");
      } else {
        toast.open("Échec de la mise à jour...", "error");
      }
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 xl:grid-cols-4">
        {interventionStatus.map((status) => (
          <InterventionColumn
            key={status}
            status={status}
            interventions={filteredActivities}
            moveIntervention={moveIntervention}
            setIsModalNewInterventionOpen={setIsModalNewInterventionOpen}
          />
        ))}
      </div>
    </DndProvider>
  );
};

type InterventionColumnProps = {
  status: string;
  interventions: InterventionType[];
  moveIntervention: (interventionId: number, toStatus: string) => void;
  setIsModalNewInterventionOpen: (isOpen: boolean) => void;
};

const InterventionColumn = ({
  status,
  interventions,
  moveIntervention,
  setIsModalNewInterventionOpen,
}: InterventionColumnProps) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: "intervention",
    drop: (item: { id: number }) => moveIntervention(item.id, status),
    collect: (monitor: any) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  const interventionsCount = interventions.filter(
    (intervention) => intervention.status === status
  ).length;

  const statusColor: any = {
    planned: "#2563EB",
    ongoing: "#059669",
    under_review: "#D97706",
    completed: "#000000",
  };

  return (
    <div
      ref={(instance) => {
        drop(instance);
      }}
      className={`sl:py-4 rounded-lg py-2 xl:px-2 ${isOver ? "bg-blue-100 dark:bg-neutral-950" : ""}`}
    >
      <div className="mb-3 flex w-full">
        <div
          className="w-2 rounded-s-lg"
          style={{ backgroundColor: statusColor[status] }}
        />
        <div className="flex w-full items-center justify-between rounded-e-lg bg-white px-5 py-4 dark:bg-dark-secondary">
          <h3 className="flex items-center text-lg font-semibold dark:text-white">
            {statusLabels[status] ?? status}
            <span className="ml-2 inline-block rounded-full bg-gray-200 p-1 text-center text-sm leading-none dark:bg-dark-tertiary"
                  style={{ width: "1.5rem", height: "1.5rem" }}>
              {interventionsCount}
            </span>
          </h3>

          <div className="flex items-center gap-1">
            <button className="flex h-6 w-5 items-center justify-center dark:text-neutral-500">
              <EllipsisVertical size={26} />
            </button>
            <button
              className="flex h-6 w-6 items-center justify-center rounded bg-gray-200 dark:bg-dark-tertiary dark:text-white"
              onClick={() => setIsModalNewInterventionOpen(true)}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      {interventions
        .filter((intervention) => intervention.status === status)
        .map((intervention) => (
          <Intervention key={intervention.id} intervention={intervention} />
        ))}
    </div>
  );
};

type InterventionProps = {
  intervention: InterventionType;
};


const Intervention = ({ intervention }: InterventionProps) => {
  const [editingIntervention, setEditingIntervention] = useState<InterventionType | null>(null);
  const [selectedIntervention, setSelectedIntervention] = useState<InterventionType | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isModalDetailsOpen, setIsModalDetailsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  const { deleteIntervention } = useInterventionApi();
  const toast = useToast();
  
  const handleDelete = async () => {
    try {
      await deleteIntervention(intervention.id);
      toast.open("Suppression confirmée - Merci de maintenir la plateforme à jour pour une coordination", "success");
    } catch (error) {
      toast.open("Échec de la suppression", "error");
      console.error("Delete error:", error);
    }
  };

  const [{ isDragging }, drag] = useDrag(() => ({
    type: "intervention",
    item: { id: intervention.id },
    collect: (monitor: any) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const interventionTagsSplit = intervention.tags ? intervention.tags.split(",") : [];

  const formattedStartDate = intervention.startDate
    ? format(new Date(intervention.startDate), "P")
    : "";
  const formattedDueDate = intervention.endDate
    ? format(new Date(intervention.endDate), "P")
    : "";

  // const numberOfComments = (intervention.comments && intervention.comments.length) || 0;
  const unreadNotificationsCount = intervention.notifications 
    ? intervention.notifications.filter(n => !n.isRead).length 
    : 0;
    
  const PriorityTag = ({
    priorityLevel,
  }: {
    priorityLevel: InterventionType["priorityLevel"];
  }) => {
    const styles = {
      emergency: "bg-red-100 text-red-800",
      critical: "bg-orange-200 text-orange-800",
      high: "bg-yellow-100 text-yellow-800",
      medium: "bg-blue-100 text-blue-800",
      low: "bg-gray-100 text-gray-800",
    };

    return (
      <div
        className={`rounded-full px-2 py-1 text-xs font-semibold ${
          styles[priorityLevel as keyof typeof styles] || "bg-gray-200 text-gray-700"
        }`}
      >
        {priorityLevel.charAt(0).toUpperCase() + priorityLevel.slice(1)}
      </div>
    );
  };

  return (
    <div
      ref={(instance) => {
        drag(instance);
      }}
      className={`mb-4 rounded-md bg-white shadow dark:bg-dark-secondary ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      {intervention.attachments && intervention.attachments.length > 0 && (
        <img
          src={`/assets/images/${intervention.attachments[0].fileURL}`}
          alt={intervention.attachments[0].fileName}
          width={400}
          height={200}
          className="h-auto w-full rounded-t-md"
        />
      )}
      <div className="p-4 md:p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {intervention.priorityLevel && (
                <div className="flex-shrink-0">
                  <PriorityTag priorityLevel={intervention.priorityLevel} />
                </div>
              )}
              {interventionTagsSplit.map((tag) => (
                <div
                  key={tag}
                  className="flex-shrink-0 rounded-full bg-blue-100 px-2 py-1 text-xs whitespace-nowrap dark:text-gray-800"
                >
                  {" "}
                  {tag}
                </div>
              ))}
            </div>
          </div>
          <div className="relative" ref={menuRef}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
              className="flex h-6 w-4 flex-shrink-0 items-center justify-center dark:text-neutral-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <EllipsisVertical size={26} />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 bottom-full z-50 w-56 rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-dark-tertiary mb-1">
                {[
                  {
                    label: "Modifier",
                    icon: Pencil,
                    onClick: () => {
                      setEditingIntervention(intervention);
                      setIsEditModalOpen(true);
                    }
                  },
                  {
                    label: "Supprimer",
                    icon: Trash2,
                    onClick: () => setIsDeleteModalOpen(true)
                  },
                  {
                    label: "Détails",
                    icon: Info,
                    onClick: () => {
                      setSelectedIntervention(intervention);
                      setIsModalDetailsOpen(true);
                    }
                  },
                  {
                    label: "Archiver",
                    icon: Archive,
                    onClick: () => console.log("Archiver", intervention.id)
                  }
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={(e) => {
                      e.stopPropagation();
                      item.onClick();
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="my-3 flex justify-between">
          <h4 className="text-md font-bold dark:text-white">{intervention.title}</h4>
          {typeof intervention.points === "number" && (
            <div className="text-xs font-semibold dark:text-white">
              {intervention.points} pts
            </div>
          )}
        </div>

        <div className="text-xs text-gray-500 dark:text-neutral-500">
          {formattedStartDate && <span>{formattedStartDate} - </span>}
          {formattedDueDate && <span>{formattedDueDate}</span>}
        </div>
        <p className="text-sm text-gray-600 dark:text-neutral-500">
          {intervention.description}
        </p>
        <div className="mt-4 border-t border-gray-200 dark:border-stroke-dark" />

        <div className="mt-3 flex items-center justify-between">
          <div className="flex -space-x-[6px] overflow-hidden">
            {intervention.assignee && (
              <img
                key={intervention.assignee.userId}
                src={`/assets/images/${intervention.assignee.profilePictureUrl!}`}
                alt={intervention.assignee.username}
                width={30}
                height={30}
                className="h-8 w-8 rounded-full border-2 border-white object-cover dark:border-dark-secondary"
              />
            )}
            {intervention.author && (
              <img
                key={intervention.author.userId}
                src={`/assets/images/${intervention.author.profilePictureUrl!}`}
                alt={intervention.author.username}
                width={30}
                height={30}
                className="h-8 w-8 rounded-full border-2 border-white object-cover dark:border-dark-secondary"
              />
            )}
          </div>
            <div
            className="flex items-center text-gray-500 dark:text-neutral-500 cursor-pointer"
            onClick={() => setIsNotificationsModalOpen(true)}
            >
              <MessageSquareMore size={20} />
              <span className="ml-1 text-sm dark:text-neutral-400">
                {unreadNotificationsCount}
            </span>
          </div>
        </div>
      </div>

    {isNotificationsModalOpen && <NotificationsModal
      // isOpen={isNotificationsModalOpen}
      onClose={() => setIsNotificationsModalOpen(false)}
      notifications={intervention.notifications || []}
    />}

      <ModalEditIntervention
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        intervention={editingIntervention}
        onUpdateSuccess={() => {
          // Rafraîchir les données si nécessaire
        }}
      />

      <ModalInterventionDetails
        open={isModalDetailsOpen}
        onClose={() => setIsModalDetailsOpen(false)}
        intervention={selectedIntervention}
      />

      <ModalConfirmDelete
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title={`l'intervention "${intervention.title}"`}
        description={
          <>
            <Divider className="dark:border-gray-700 my-3" />
            <p className="text-sm mt-2">
              Cette suppression entraînera également :
            </p>
            <ul className="text-xs list-disc pl-5 mt-1 space-y-1">
              <li>La suppression de tous les indicateurs associés</li>
              <li>La suppression des pièces jointes</li>
              <li>L'archivage des notifications liées</li>
            </ul>
          </>
        }
      />
    </div>
  );
};

export default BoardView;

