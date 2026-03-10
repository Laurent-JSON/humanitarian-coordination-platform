import { useEffect, useState } from "react";
import Modal from "../../../../components/dashboard/Modal";
import { formatISO, parseISO } from "date-fns";
import { useToast } from "../../../../components/common/toast";
import { useProjectApi } from "../../../../state/axiosApi";
import { Project } from "../../../../state/api";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
};

const ModalEditProject = ({ isOpen, onClose, project }: Props) => {
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { updateProject } = useProjectApi();
  const toast = useToast();

  useEffect(() => {
    if (project) {
      setProjectName(project.title || "");
      setDescription(project.description || "");
      setStartDate(project.startDate ? project.startDate.slice(0, 10) : "");
      setEndDate(project.endDate ? project.endDate.slice(0, 10) : "");
    }
  }, [project]);

  const handleSubmit = async () => {
    if (!projectName || !startDate || !endDate) return;

    const formattedStartDate = formatISO(new Date(startDate), { representation: "complete" });
    const formattedEndDate = formatISO(new Date(endDate), { representation: "complete" });

    setIsLoading(true);
    try {
      await updateProject(project.id, {
        title: projectName,
        description,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
      });

      toast.open(
        `Projet "${projectName}" mis à jour • ${new Date().toLocaleDateString('fr-FR')}`,
        "success"
      );
      onClose();
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || "Échec de la mise à jour du projet";
      console.error(error);
      toast.open(errorMsg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = () => {
    return projectName && description && startDate && endDate;
  };

  const inputStyles =
    "w-full rounded border border-gray-300 p-2 shadow-sm dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:outline-none";

  return (
    <Modal isOpen={isOpen} onClose={onClose} name="Modifier le Projet">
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
          placeholder="Nom du projet humanitaire"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
        />
        <textarea
          className={inputStyles}
          placeholder="Description & Objectives"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className={`focus-offset-2 mt-4 flex w-full justify-center rounded-md border border-transparent bg-blue-primary px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
            !isFormValid() || isLoading ? "cursor-not-allowed opacity-50" : ""
          }`}
          disabled={!isFormValid() || isLoading}
        >
          {isLoading ? "Enregistrement..." : "Enregistrer les modifications"}
        </button>
      </form>
    </Modal>
  );
};

export default ModalEditProject;
