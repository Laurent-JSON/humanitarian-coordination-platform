import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../redux";
import { setIsSidebarCollapsed } from "../../../state";
import { useProjectApi } from "../../../state/axiosApi";
import useAuth from "../../../hooks/useAuth";
import { Project } from "../../../state/api";
import axios from "axios";
import Logo from "../../../assets/images/logo.png";
import { truncateText } from "../../../utils/truncateText";

import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Home,
  Layers3,
  LockIcon,
  LucideIcon,
  MoreHorizontal,
  Search,
  Settings,
  ShieldAlert,
  User,
  X,
  Pencil,
  Trash2,
  Info,
  UserCog,
  Users2,
  Archive,
  Handshake,
  CalendarDays,
  Plus,
  Users,
} from "lucide-react";

import ModalConfirmDelete from "../../../components/dashboard/ModalConfirmDelete";
import ModalEditProject from "../../../dashboard/routes/projects/ModalEditProject"; 
import ModalProjectDetails from "../../../dashboard/routes/projects/ModalProjectDetails";
import ModalAssignProjectManager from "../../../dashboard/routes/projects/ModalAssignProjectManager";
import { useToast } from "../../../components/common/toast";
import OchaLogo from "../../../assets/images/ocha-lockup-blue.svg";
import ModalNewProject from "../../../dashboard/routes/projects/ModalNewProject";

const Sidebar = () => {
  // @ts-ignore
  const { auth: { role } } = useAuth();
  const [showProjects, setShowProjects] = useState(true);
  const [showPriority, setShowPriority] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);

  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [projectToView, setProjectToView] = useState<Project | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [projectToAssign, setProjectToAssign] = useState<Project | null>(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  const dispatch = useAppDispatch();
  const isSidebarCollapsed = useAppSelector((state) => state.global.isSidebarCollapsed);

  const searchQuery = useAppSelector((state) =>
    state.global.projectSearchQuery?.toLowerCase() ?? ""
  );


  
  const { getProjects, deleteProject } = useProjectApi();
  const toast = useToast();
  
  const filteredProjects = searchQuery
    ? projects.filter((p) =>
        p.title.toLowerCase().includes(searchQuery) ||
        p.description?.toLowerCase().includes(searchQuery)
      )
    : projects;

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchProjects = async () => {
      try {
        const data = await getProjects({ signal: controller.signal });
        if (isMounted) {
          setProjects(data);
        }
      } catch (err: any) {
        if (axios.isCancel(err)) return;
        console.error("Erreur lors du chargement des projets", err);
      }
    };

    fetchProjects();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [getProjects]);

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    try {
      await deleteProject(projectToDelete.id);
      toast.open("Ce Projet humanitaire a été retiré de la plateforme. Merci d'avoir oeuvré pour un impact positif", "success");
      setProjects((prev) => prev.filter((p) => p.id !== projectToDelete.id));
      setIsConfirmOpen(false);
      setProjectToDelete(null);
    } catch (error: any) {
      if (error.response.status !== 500) {
        toast.open(error.response?.data?.message || "Échec de suppression du projet...", "error");
      } else {
        toast.open("Échec de suppression du projet...", "error");
      }
    }
  };

  const sidebarClassNames = `fixed flex flex-col h-full justify-between shadow-xl
    transition-all duration-300 z-40 dark:bg-black overflow-y-auto bg-white
    ${isSidebarCollapsed ? "w-0 hidden" : "w-64"}
  `;

  const handleSignOut = async () => {
    try {
      alert('User request to logout. then we should show the confirmation button');
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  const currentUserDetails = {
    profilePictureUrl: false,
    username: 'Laurenzo',
  }


  return (
    <div className={sidebarClassNames}>
      <div className="flex h-full w-full flex-col justify-start">
        
        <div className="z-50 flex min-h-[56px] w-64 items-center justify-between bg-white px-6 pt-3 dark:bg-black">
          <a
            href="/"
            className="flex items-center"
            title="Retour à l'accueil"
            style={{ textDecoration: "none" }}
          >
            <img
              src={OchaLogo}
              alt="OCHA Logo"
              style={{ height: 32, width: "auto", display: "block" }}
            />
          </a>
          {!isSidebarCollapsed && (
            <button
              className="py-3"
              onClick={() => dispatch(setIsSidebarCollapsed(!isSidebarCollapsed))}
            >
              <X className="h-6 w-6 text-gray-800 hover:text-gray-500 dark:text-white" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-5 border-y-[1.5px] border-gray-200 px-8 py-4 dark:border-gray-700">
          <img src={Logo} alt="Logo" width={40} height={40} />
          <div>
            <h3 className="text-md font-bold tracking-wide dark:text-gray-200">E-COORD TEAM</h3>
            <div className="mt-1 flex items-start gap-2">
              <LockIcon className="mt-[0.1rem] h-3 w-3 text-gray-500 dark:text-gray-400" />
              <p className="text-xs text-gray-500">Private</p>
            </div>
          </div>
        </div>

        <nav className="z-10 w-full">
          <SidebarLink icon={Home} label="Accueil" href="/dashboard/" />
          <SidebarLink icon={CalendarDays} label="Chronologie" href="/dashboard/timeline" />
          <SidebarLink icon={Search} label="Recherche" href="/dashboard/search" />
          <SidebarLink icon={User} label="Mon compte" href="/dashboard/profile" />
          <SidebarLink icon={Users} label="Utilisateurs" href="/dashboard/users" />
          {role === 4500 && <SidebarLink icon={Handshake} label="ONG/agences" href="/dashboard/organizations" />}
        </nav>
        {role !== 4500 && (
          <>
            {filteredProjects.length === 0 ? (
              <button
                onClick={() => setIsNewProjectOpen(true)}
                className="flex w-full items-center justify-between px-8 py-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <span>New Project</span>
                <Plus className="h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={() => setShowProjects((prev) => !prev)}
                className="flex w-full items-center justify-between px-8 py-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <span>Projects</span>
                {showProjects ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </button>
            )}
            {showProjects &&
              filteredProjects?.map((project) => (
                <SidebarLink
                  key={project.id}
                  icon={Briefcase}
                  label={truncateText(project.title, 15)}
                  fullLabel={project.title}
                  href={`/dashboard/projects/${project.id}`}
                  menuItems={[
                    {
                      label: "Modifier le projet",
                      icon: Pencil,
                      onClick: () => {
                        setProjectToEdit(project); // 👈
                        setIsEditOpen(true); // 👈
                      },
                    },
                    {
                      label: "Supprimer",
                      icon: Trash2,
                      onClick: () => {
                        setProjectToDelete(project);
                        setIsConfirmOpen(true);
                      },
                    },
                    {
                      label: "Détails",
                      icon: Info,
                      onClick: () => {
                        setProjectToView(project);
                        setIsDetailsOpen(true);
                      },
                    },
                    {
                      label: "Chargé de projet",
                      icon: UserCog,
                      onClick: () => {
                        setProjectToAssign(project);
                        setIsAssignOpen(true);
                      },
                    },
                    { label: "Voir les membres", icon: Users2 },
                    { label: "Archiver", icon: Archive },
                  ]}
                />
              ))}
          </>
        )}
        {role !== 4500 && (
          <>
            <button
              onClick={() => setShowPriority((prev) => !prev)}
              className="flex w-full items-center justify-between px-8 py-3 text-gray-500"
            >
              <span>Priority</span>
              {showPriority ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>

            {showPriority && (
              <>
                <SidebarLink icon={AlertCircle} label="Urgent" href="/dashboard/priority/emergency" />
                <SidebarLink icon={ShieldAlert} label="Critique" href="/dashboard/priority/critical" />
                <SidebarLink icon={AlertTriangle} label="Elevée" href="/dashboard/priority/high" />
                <SidebarLink icon={AlertOctagon} label="Moyenne" href="/dashboard/priority/medium" />
                <SidebarLink icon={Layers3} label="Faible" href="/dashboard/priority/low" />
              </>
            )}
          </>
        )}
      </div>

      <div className="z-10 mt-32 flex w-full flex-col items-center gap-4 bg-white px-8 py-4 dark:bg-black md:hidden">
        <div className="flex w-full items-center">
          <div className="align-center flex h-9 w-9 justify-center">
            {currentUserDetails?.profilePictureUrl ? (
              <img
                src={`https://pm-s3-images.s3.us-east-2.amazonaws.com/${currentUserDetails?.profilePictureUrl}`}
                alt={currentUserDetails?.username || "User Profile Picture"}
                width={100}
                height={50}
                className="h-full rounded-full object-cover"
              />
            ) : (
              <User className="h-6 w-6 cursor-pointer self-center rounded-full dark:text-white" />
            )}
          </div>
          <span className="mx-3 text-gray-800 dark:text-white">
            {currentUserDetails?.username}
          </span>
          <button
            className="self-start rounded bg-blue-400 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 md:block"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Modal de création */}
      <ModalNewProject
        isOpen={isNewProjectOpen}
        onClose={() => setIsNewProjectOpen(false)}
      />

      {/* Modal de suppression */}
      <ModalConfirmDelete
        open={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setProjectToDelete(null);
        }}
        onConfirm={handleDeleteProject}
        title={projectToDelete?.title}
      />

      {/* Modal de modification */}
      <ModalEditProject
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setProjectToEdit(null);
        }}
        project={projectToEdit!}
      />

      <ModalProjectDetails
        open={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setProjectToView(null);
        }}
        project={projectToView!}
      />

      <ModalAssignProjectManager
        open={isAssignOpen}
        onClose={() => {
          setIsAssignOpen(false);
          setProjectToAssign(null);
        }}
        project={projectToAssign!}
      />
    </div>
  );
};

interface SidebarLinkProps {
  href: string;
  icon: LucideIcon;
  label: string;
  fullLabel?: string;
  menuItems?: { label: string; icon: LucideIcon; onClick?: () => void }[];
}

const SidebarLink = ({
  href,
  icon: Icon,
  label,
  fullLabel,
  menuItems,
}: SidebarLinkProps) => {
  const location = useLocation();
  const isActive = location.pathname === href;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const [menuPosition, setMenuPosition] = useState<"top" | "bottom">("bottom");

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (isMenuOpen && menuButtonRef.current) {
      const rect = menuButtonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const estimatedMenuHeight = 280;

      if (spaceBelow < estimatedMenuHeight) {
        setMenuPosition("top");
      } else {
        setMenuPosition("bottom");
      }
    }
  }, [isMenuOpen]);

  return (
    <div className="relative" ref={ref}>
      <Link to={href} className="w-full" title={fullLabel ?? label}>
        <div
          className={`group relative flex cursor-pointer items-center justify-between gap-3 transition-colors
            hover:bg-gray-100 dark:hover:bg-gray-700 px-8 py-3
            ${
              isActive || isMenuOpen
                ? "bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-white"
                : "dark:bg-black"
            }
          `}
        >
          {isActive && (
            <div className="absolute left-0 top-0 h-full w-[5px] bg-blue-200" />
          )}
          <div className="flex items-center gap-3">
            <Icon className="h-6 w-6 text-gray-800 dark:text-gray-100" />
            <span className="font-medium text-gray-800 dark:text-gray-100">{label}</span>
          </div>

          {menuItems && (
            <button
              ref={menuButtonRef}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsMenuOpen((prev) => !prev);
              }}
              className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-gray-200 dark:hover:bg-gray-800"
            >
              <MoreHorizontal className="h-4 w-4 text-gray-500" />
            </button>
          )}
        </div>
      </Link>

      {isMenuOpen && menuItems && (
        <div
          className={`absolute right-4 z-50 w-56 rounded-lg border py-2 shadow-lg dark:border-gray-700
          ${menuPosition === "top" ? "bottom-full mb-2" : "top-full mt-2"}
          bg-gray-50 dark:bg-[#111827]`}
        >
          {menuItems.map(({ label, icon: ItemIcon, onClick }) => (
            <button
              key={label}
              onClick={() => {
                setIsMenuOpen(false);
                if (onClick) onClick();
              }}
              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <ItemIcon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Sidebar;
