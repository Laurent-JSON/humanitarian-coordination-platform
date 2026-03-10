import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import ProjectHeader from "./ProjectHeader";
import Board from "./views/BoardView";
import List from "./views/ListView";
import Timeline from "./views/TimelineView";
import Table from "./views/TableView";
import ModalNewIntervention from "../../../components/dashboard/ModalNewIntervention";
import EmptyState from "../../../components/common/EmptyState";

const Project = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("Board");
  const [isModalNewInterventionOpen, setIsModalNewInterventionOpen] = useState(false);
  const [isEmptyState, setIsEmptyState] = useState(false);

  useEffect(() => {
    setActiveTab("Board");
    setIsEmptyState(false); // Reset à false quand l'ID change
  }, [id]);

  if (!id) return <p className="text-red-500">Project ID is missing</p>;

  const renderContent = () => {
    const commonProps = {
      id,
      setIsModalNewInterventionOpen,
      onEmptyState: setIsEmptyState
    };

    // Toujours rendre le BoardView mais le cacher si emptyState est vrai
    return (
      <>
        {isEmptyState && (
          <EmptyState
            title="Aucune intervention trouvée"
            description="Commencez par créer votre première intervention."
            action={
              <button
                className="flex items-center rounded bg-blue-primary px-3 py-2 text-white hover:bg-blue-600"
                onClick={() => setIsModalNewInterventionOpen(true)}
              >
                Créer une intervention
              </button>
            }
          />
        )}
        
        <div style={{ display: isEmptyState ? 'none' : 'block' }}>
          {activeTab === "Board" && <Board {...commonProps} />}
          {activeTab === "List" && <List {...commonProps} />}
          {activeTab === "Timeline" && <Timeline {...commonProps} />}
          {activeTab === "Table" && <Table {...commonProps} />}
        </div>
      </>
    );
  };

  return (
    <div>
      <ModalNewIntervention
        isOpen={isModalNewInterventionOpen}
        onClose={() => setIsModalNewInterventionOpen(false)}
        id={id}
        onInterventionCreated={() => setIsEmptyState(false)}
      />
      <ProjectHeader activeTab={activeTab} setActiveTab={setActiveTab} />
      {renderContent()}
    </div>
  );
};

export default Project;
