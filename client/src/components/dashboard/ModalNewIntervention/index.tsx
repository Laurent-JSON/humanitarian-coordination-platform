import Modal from "../Modal";
import { PriorityLevel, InterventionStatus } from "../../../state/api";
import React, { useState } from "react";
import { formatISO } from "date-fns";
import { useInterventionApi } from "../../../state/axiosApi";
import { useToast } from "../../common/toast";
import ZoneSelectorModal from "./ZoneSelectorModal";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  id?: string | null;
  onInterventionCreated?: () => void;
};

const ModalNewIntervention = ({ isOpen, onClose, id = null, onInterventionCreated }: Props) => {
  const { createIntervention } = useInterventionApi();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<InterventionStatus>(
    InterventionStatus.planned
  );
  const [priorityLevel, setPriorityLevel] = useState<PriorityLevel>(
    PriorityLevel.medium
  );
  const [tags, setTags] = useState("");
  const [needs, setNeeds] = useState("");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [zoneModalOpen, setZoneModalOpen] = useState(false);
  const [selectedZoneName, setSelectedZoneName] = useState("");

  const handleSubmit = async () => {
    if (!title || !zoneId || !(id !== null || projectId)) return;

    setIsLoading(true);
    try {
      const formattedStartDate = startDate
        ? formatISO(new Date(startDate), { representation: "complete" })
        : undefined;

      const formattedDueDate = dueDate
        ? formatISO(new Date(dueDate), { representation: "complete" })
        : undefined;

      await createIntervention({
        title,
        description,
        status,
        priorityLevel,
        tags,
        needs,
        startDate: formattedStartDate,
        endDate: formattedDueDate,
        zoneId: parseInt(zoneId),
        projectId: id !== null ? Number(id) : Number(projectId),
      });

      setTitle("");
      setDescription("");
      setStartDate("");
      setDueDate("");
      setTags("");
      setNeeds("");
      setZoneId("");
      setSelectedZoneName("");

      toast.open("Nouvelle activité enregistrée - Prête pour déploiement", "success");
      onClose();
      onInterventionCreated?.();
    } catch (error: any) {
      console.error("Erreur création activité:", error);
      const defaultMsg = "Erreur lors de la planification de l'intervention";
      if (error.response.status !== 500) {
        toast.open(error.response?.data?.message || defaultMsg, "error");
      } else toast.open(defaultMsg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = () => {
    return title && zoneId && (id !== null || projectId);
  };

  const selectStyles =
    "mb-4 block w-full rounded border border-gray-300 px-3 py-2 dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:outline-none";

  const inputStyles =
    "w-full rounded border border-gray-300 p-2 shadow-sm dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:outline-none";

  return (
    <Modal isOpen={isOpen} onClose={onClose} name="Nouvelle Intervention">
      <form
        className="mt-4 space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <input
          type="text"
          className={inputStyles}
          placeholder="Titre de l'intervention"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className={inputStyles}
          placeholder="Description des actions"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-2">
          <select
            className={selectStyles}
            value={status}
            onChange={(e) =>
              setStatus(
                InterventionStatus[
                  e.target.value as keyof typeof InterventionStatus
                ]
              )
            }
          >
            <option value="">Statut</option>
            <option value={InterventionStatus.planned}>Planifiée</option>
            <option value={InterventionStatus.ongoing}>En cours</option>
            <option value={InterventionStatus.under_review}>
              En révision
            </option>
            <option value={InterventionStatus.completed}>Terminée</option>
          </select>

          <select
            className={selectStyles}
            value={priorityLevel}
            onChange={(e) =>
              setPriorityLevel(
                PriorityLevel[e.target.value as keyof typeof PriorityLevel]
              )
            }
          >
            <option value="">Priorité</option>
            <option value={PriorityLevel.emergency}>Urgence</option>
            <option value={PriorityLevel.critical}>Critique</option>
            <option value={PriorityLevel.high}>Elevé</option>
            <option value={PriorityLevel.medium}>Moyenne</option>
            <option value={PriorityLevel.low}>Basse</option>
          </select>
        </div>

        <input
          type="text"
          className={inputStyles}
          placeholder="Mots-clés (séparés par des virgules)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-2">
          <input
            type="date"
            className={inputStyles}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <input
            type="date"
            className={inputStyles}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <input
          type="text"
          className={inputStyles}
          placeholder="Besoins identifiés"
          value={needs}
          onChange={(e) => setNeeds(e.target.value)}
        />

        <div
          onClick={() => setZoneModalOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setZoneModalOpen(true);
          }}
          tabIndex={0}
          className={`cursor-pointer ${inputStyles} flex items-center justify-between bg-gray-50 hover:bg-gray-100 dark:bg-dark-tertiary dark:hover:bg-dark-secondary`}
        >
          <span className={selectedZoneName ? "text-black dark:text-white" : "text-gray-400 dark:text-gray-300"}>
            {selectedZoneName || "Zone d'intervention"}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-gray-500 dark:text-gray-300"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.21 8.27a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </div>

        {id === null && (
          <input
            type="text"
            className={inputStyles}
            placeholder="ID Projet"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          />
        )}

        <button
          type="submit"
          className={`focus-offset-2 mt-4 flex w-full justify-center rounded-md border border-transparent bg-blue-primary px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
            !isFormValid() || isLoading ? "cursor-not-allowed opacity-50" : ""
          }`}
          disabled={!isFormValid() || isLoading}
        >
          {isLoading ? "Enregistrement..." : "Créer l'Intervention"}
        </button>
      </form>

      <ZoneSelectorModal
        open={zoneModalOpen}
        onClose={() => setZoneModalOpen(false)}
        initialZone={zoneId ? { id: parseInt(zoneId), name: selectedZoneName } : undefined}
        onSelect={({ id, name }) => {
          setZoneId(id.toString());
          setSelectedZoneName(name);
        }}
      />
    </Modal>
  );
};

export default ModalNewIntervention;
