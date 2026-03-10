/*
 * src/dashboard/DashboardShell.tsx
 * This component wraps all dashboard routes and applies dashboard-specific providers and layout.
 */
import React, { ReactNode, useEffect } from 'react';
import DashboardWrapper from './DashboardWrapper';
import '../assets/styles/dashboard.css'; // Tailwind + dashboard-only styles

interface DashboardShellProps {
  children: ReactNode;
}

const DashboardShell: React.FC<DashboardShellProps> = ({ children }) => {

  useEffect(() => {
    // Ajout de la classe au chargement du dashboard
    document.documentElement.classList.add("layout-dashboard");
    document.body.classList.add("layout-dashboard");

    return () => {
      // Suppression de la classe quand on quitte le dashboard
      document.documentElement.classList.remove("layout-dashboard");
      document.body.classList.remove("layout-dashboard");
    };
  }, []);

  return (
    // DashboardWrapper provides Redux store, theming, and layout structure
    <DashboardWrapper>
      {children}
    </DashboardWrapper>
  );
};

export default DashboardShell;

