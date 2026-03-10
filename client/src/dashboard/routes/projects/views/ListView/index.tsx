import { useEffect, useState } from "react";
import Header from "../../../../../components/dashboard/Header";
import InterventionCard from "../../../../../components/dashboard/InterventionCard";
import { Intervention as InterventionType } from "../../../../../state/api";
import { useAppSelector } from "../../../../../redux";
import { useInterventionApi } from "../../../../../state/axiosApi";

type Props = {
  id: string;
  setIsModalNewInterventionOpen: (isOpen: boolean) => void;
  onEmptyState: (isEmpty: boolean) => void; // Maintenant obligatoire
};

const ListView = ({ id, setIsModalNewInterventionOpen, onEmptyState }: Props) => {
  const [interventions, setInterventions] = useState<InterventionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getInterventions } = useInterventionApi();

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
        // Notifie le parent SI vide (après le setInterventions)
        onEmptyState(data.length === 0); // Pas de vérification if(onEmptyState) car obligatoire
      } catch (err: any) {
        if (err.name !== "CanceledError") {
          console.error(err);
          setError(err.response?.data?.message || "Erreur de chargement");
          onEmptyState(false); // En cas d'erreur, on considère non vide
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [id, getInterventions, onEmptyState]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>An error occurred while fetching interventions</div>;

  return (
    <div className="px-4 pb-8 xl:px-6">
      <div className="pt-5">
        <Header
          name="List"
          buttonComponent={
            <button
              className="flex items-center rounded bg-blue-primary px-3 py-2 text-white hover:bg-blue-600"
              onClick={() => setIsModalNewInterventionOpen(true)}
            >
              Add Activity
            </button>
          }
          isSmallText
        />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {filteredActivities?.map((intervention: InterventionType) => (
          <InterventionCard key={intervention.id} intervention={intervention} />
        ))}
      </div>
    </div>
  );
};

export default ListView;
