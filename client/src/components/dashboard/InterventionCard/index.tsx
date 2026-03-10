import { Intervention } from "../../../state/api";
import { format } from "date-fns";
import { fr } from 'date-fns/locale'; // Import de la locale française

type Props = {
  intervention: Intervention;
};

const InterventionCard = ({ intervention }: Props) => {
  // Traduction des statuts
  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'planned': return 'Planifié';
      case 'ongoing': return 'En cours';
      case 'under_review': return 'En validation';
      case 'completed': return 'Terminé';
      default: return status;
    }
  };

  // Traduction des priorités
  const getPriorityLabel = (priority: string) => {
    switch(priority) {
      case 'emergency': return 'Urgence';
      case 'critical': return 'Critique';
      case 'high': return 'Élevée';
      case 'medium': return 'Moyenne';
      case 'low': return 'Basse';
      default: return priority;
    }
  };

  return (
    <div className="mb-3 rounded bg-white p-4 shadow dark:bg-dark-secondary dark:text-white">
      {intervention.attachments && intervention.attachments.length > 0 && (
        <div>
          <strong>Pièces jointes :</strong>
          <div className="flex flex-wrap">
            {intervention.attachments && intervention.attachments.length > 0 && (
              <img
                src={`/${intervention.attachments[0].fileURL}`}
                alt={intervention.attachments[0].fileName}
                width={400}
                height={200}
                className="rounded-md"
              />
            )}
          </div>
        </div>
      )}
      <p>
        <strong>ID :</strong> {intervention.id}
      </p>
      <p>
        <strong>Titre :</strong> {intervention.title}
      </p>
      <p>
        <strong>Description :</strong>{" "}
        {intervention.description || "Aucune description fournie"}
      </p>
      <p>
        <strong>Statut :</strong> {getStatusLabel(intervention.status)}
      </p>
      <p>
        <strong>Priorité :</strong> {getPriorityLabel(intervention.priorityLevel)}
      </p>
      <p>
        <strong>Besoins :</strong> {intervention.needs || "Aucun besoin spécifié"}
      </p>
      <p>
        <strong>Tags :</strong> {intervention.tags || "Aucun tag"}
      </p>
      <p>
        <strong>Date de début :</strong>{" "}
        {intervention.startDate ? format(new Date(intervention.startDate), "PP", { locale: fr }) : "Non définie"}
      </p>
      <p>
        <strong>Date de fin :</strong>{" "}
        {intervention.endDate ? format(new Date(intervention.endDate), "PP", { locale: fr }) : "Non définie"}
      </p>
    </div>
  );
};

export default InterventionCard;
