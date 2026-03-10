
/*
 * src/dashboard/DashboardWrapper.tsx
 * Provides Redux store, dark mode toggling, Sidebar and Navbar for the dashboard.
 */
import React, { useEffect, ReactNode } from 'react';
import Navbar from '../components/dashboard/Navbar';
import Sidebar from '../components/dashboard/Sidebar';
import { useAppSelector } from '../redux';

interface DashboardWrapperProps {
  children: ReactNode;
}

const DashboardLayout: React.FC<DashboardWrapperProps> = ({ children }) => {
  const isSidebarCollapsed = useAppSelector(state => state.global.isSidebarCollapsed);
  const isDarkMode = useAppSelector(state => state.global.isDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  return (
    <div className="flex min-h-screen w-full bg-gray-50 text-gray-900 dark:bg-dark-bg dark:text-gray-200">
      <Sidebar />
      <main className={`flex w-full flex-col ${isSidebarCollapsed ? '' : 'md:pl-64'}`}>
        <Navbar />
        {children}
      </main>
    </div>
  );
};

const DashboardWrapper: React.FC<DashboardWrapperProps> = ({ children }) => (
  <>
  {/* <StoreProvider> */}
    {/* <AuthProvider>  Global AuthProvider should wrap in main.tsx */}
      <DashboardLayout>{children}</DashboardLayout>
    {/* </AuthProvider> */}
  {/* </StoreProvider> */}
  </>
);

export default DashboardWrapper;
