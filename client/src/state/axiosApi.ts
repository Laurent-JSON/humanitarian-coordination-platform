import { Project, Intervention, Zone, ChangeOwnerResponse, SimplifiedUser, UserProfile, Indicator, Organization, Role, NotificationType } from "./api";
import useAxiosPrivate from "../hooks/useAxiosPrivate";

export const useProjectApi = () => {
  const axiosPrivate = useAxiosPrivate();

  const getProjects = async (options?: {
    signal?: AbortSignal;
    all?: boolean;
  }): Promise<Project[]> => {
    try {
      const response = await axiosPrivate.get("/projects", {
        signal: options?.signal,
        params: {
          all: options?.all ? 'true' : undefined
        }
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch projects", error);
      throw error;
    }
  };

  const createProject = async (project: Partial<Project>): Promise<Project> => {
    try {
      const response = await axiosPrivate.post("/projects", project);
      return response.data;
    } catch (error: any) {
      // Ajoutez cette ligne pour mieux voir les erreurs dans la console
      console.log("ERREUR COMPLÈTE:", error.response?.data);
      throw error; // On laisse passer l'erreur telle quelle
    }
  };

  const updateProject = async (id: number, project: Partial<Project>): Promise<Project> => {
    try {
      const response = await axiosPrivate.put(`/projects/${id}`, project);
      return response.data;
    } catch (error) {
      console.error(`Failed to update project with id ${id}`, error);
      throw error;
    }
  };

  const deleteProject = async (id: number): Promise<{ message: string }> => {
    try {
      const response = await axiosPrivate.delete(`/projects/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to delete project with id ${id}`, error);
      throw error;
    }
  };

  const changeProjectOwner = async (
    projectId: number,
    newOwnerId: number
  ): Promise<ChangeOwnerResponse> => {
    try {
      const response = await axiosPrivate.patch(
        `/projects/${projectId}/change-owner`,
        { newOwnerId }
      );
      return response.data;
    } catch (error) {
      console.error(`Failed to change owner for project ${projectId}`, error);
      throw error;
    }
  };

  return {
    getProjects,
    createProject,
    updateProject,
    deleteProject,
    changeProjectOwner,
  };
};

export const useInterventionApi = () => {
  const axiosPrivate = useAxiosPrivate();

const getInterventions = async (
  projectId?: number,
  options?: { 
    signal?: AbortSignal;
    all?: boolean; 
  }
): Promise<Intervention[]> => {
  try {
    const response = await axiosPrivate.get("/interventions", {
      params: {
        ...(projectId !== undefined ? { projectId } : {}),
        all: options?.all ? 'true' : undefined
      },
      signal: options?.signal,
    });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch interventions", error);
    throw error;
  }
};

  const getInterventionsByPriority = async (
    priority: string,
    options?: { signal?: AbortSignal }
  ): Promise<Intervention[]> => {
    const response = await axiosPrivate.get("/interventions", {
      params: { priority },
      signal: options?.signal,
    });
    return response.data;
  };

  const createIntervention = async (
    intervention: Partial<Intervention>
  ): Promise<Intervention> => {
    const response = await axiosPrivate.post("/interventions", intervention);
    return response.data;
  };

  const updateInterventionStatus = async (
    interventionId: number,
    status: string
  ): Promise<Intervention> => {
    const response = await axiosPrivate.patch(
      `/interventions/${interventionId}/status`,
      { status }
    );
    return response.data;
  };

  const updateIntervention = async (
    interventionId: number,
    intervention: Partial<Intervention>
  ): Promise<Intervention> => {
    const response = await axiosPrivate.patch(
      `/interventions/${interventionId}`,
      intervention
    );
    return response.data;
  };

  const deleteIntervention = async (
    interventionId: number
  ): Promise<void> => {
    await axiosPrivate.delete(`/interventions/${interventionId}`);
  };

  return {
    getInterventions,
    getInterventionsByPriority,
    createIntervention,
    updateInterventionStatus,
    updateIntervention,
    deleteIntervention,
  };
};

export const useIndicatorApi = () => {
  const axiosPrivate = useAxiosPrivate();

  const getIndicators = async (
    interventionId: number,
    options?: { signal?: AbortSignal }
  ): Promise<Indicator[]> => {
    const response = await axiosPrivate.get(
      `/indicators/interventions/${interventionId}`,
      { signal: options?.signal }
    );
    return response.data;
  };

  const addIndicator = async (
    interventionId: number,
    indicatorData: { name: string; value: number; unit?: string }
  ): Promise<Indicator> => {
    const response = await axiosPrivate.post(
      `/indicators/interventions/${interventionId}/indicators`,
      indicatorData
    );
    return response.data;
  };

  const updateIndicator = async (
    indicatorId: number,
    indicatorData: { name: string; value: number; unit?: string }
  ): Promise<Indicator> => {
    const response = await axiosPrivate.put(
      `/indicators/${indicatorId}`,
      indicatorData
    );
    return response.data;
  };

  const deleteIndicator = async (
    indicatorId: number
  ): Promise<void> => {
    await axiosPrivate.delete(`/indicators/${indicatorId}`);
  };

  return {
    getIndicators,
    addIndicator,
    updateIndicator,
    deleteIndicator,
  };
};

export const useZoneApi = () => {
  const axiosPrivate = useAxiosPrivate();

  const getZones = async (
    type?: "site" | "camp" | "community",
    options?: { signal?: AbortSignal }
  ): Promise<Zone[]> => {
    const response = await axiosPrivate.get("/zones", {
      params: type ? { type } : undefined,
      signal: options?.signal,
    });
    return response.data;
  };

  const createZone = async (zone: {
    name: string;
    type: "site" | "camp" | "community";
    priorityLevel?: "low" | "medium" | "high";
    securityLevel?: "unknown" | "secure" | "moderate" | "high_risk" | "no_access";
    accessibility?: "unknown" | "fully_accessible" | "partially_accessible" | "inaccessible";
    mainNeeds?: string[];
    affectedPopulation?: number;
    imageUrl?: string;
  }): Promise<Zone> => {
    const response = await axiosPrivate.post("/zones", zone);
    return response.data;
  };

  const updateZone = async (
    id: number,
    updates: {
      name?: string;
      type?: "site" | "camp" | "community";
      priorityLevel?: "low" | "medium" | "high";
      securityLevel?: "unknown" | "secure" | "moderate" | "high_risk" | "no_access";
      accessibility?: "unknown" | "fully_accessible" | "partially_accessible" | "inaccessible";
      mainNeeds?: string[];
      affectedPopulation?: number | null;
      imageUrl?: string;
    }
  ): Promise<Zone> => {
    const response = await axiosPrivate.put(`/zones/${id}`, updates);
    return response.data;
  };

  const deleteZone = async (id: number): Promise<{ message: string; deletedZoneId: number }> => {
    const response = await axiosPrivate.delete(`/zones/${id}`);
    return response.data;
  };

  const importZonesFromExcel = async (file: File): Promise<{ message: string; zones: Zone[] }> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axiosPrivate.post("/zones/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  };

  const updateZoneImage = async (
    id: number,
    file: File
  ): Promise<{ message: string; zone: Zone }> => {
    const formData = new FormData();
    formData.append("zone_img", file); // ⚠️ doit correspondre au champ Multer (upload.single("zone_img"))

    const response = await axiosPrivate.put(`/zones/${id}/image`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  };

  return {
    getZones,
    createZone,
    updateZone,
    deleteZone,
    importZonesFromExcel,
    updateZoneImage,
  };
};


export const useOrganizationApi = () => {
  const axiosPrivate = useAxiosPrivate();

  const createOrganization = async (
    organizationData: {
      name: string;
      description?: string;
      address?: string;
      type: 'COORDINATOR' | 'IMPLEMENTER' | 'DONOR' | 'GOVERNMENT';
    }
  ): Promise<Organization> => {
    const response = await axiosPrivate.post("/organizations", organizationData);
    return response.data;
  };

  const getAllOrganizations = async (
    options?: { signal?: AbortSignal }
  ): Promise<Organization[]> => {
    const response = await axiosPrivate.get("/organizations", {
      signal: options?.signal,
    });
    return response.data;
  };

  const getOrganizationDetails = async (
    organizationId: number,
    options?: { signal?: AbortSignal }
  ): Promise<Organization> => {
    const response = await axiosPrivate.get(`/organizations/${organizationId}`, {
      signal: options?.signal,
    });
    return response.data;
  };

  const updateOrganization = async (
    organizationId: number,
    updateData: {
      name?: string;
      description?: string;
      address?: string;
      type?: 'COORDINATOR' | 'IMPLEMENTER' | 'DONOR' | 'GOVERNMENT';
      status?: 'active' | 'suspended';
    }
  ): Promise<Organization> => {
    const response = await axiosPrivate.put(
      `/organizations/${organizationId}`,
      updateData
    );
    return response.data;
  };

  const toggleOrganizationStatus = async (
    organizationId: number
  ): Promise<Organization> => {
    const response = await axiosPrivate.patch(
      `/organizations/${organizationId}/toggle-organisation-status`
    );
    return response.data;
  };

  const regenerateAccessCode = async (
    organizationId?: number
  ): Promise<{ 
    message: string;
    codeAcces: string 
  }> => {
    const url = organizationId 
      ? `/organizations/${organizationId}/generate-code`
      : '/organizations/generate-code';
    
    const response = await axiosPrivate.patch(url);
    return response.data;
  };
  
  const deleteOrganization = async (
    organizationId: number
  ): Promise<{
    message: string;
    deletedOrganization: {
      id: number;
      name: string;
    }
  }> => {
    const response = await axiosPrivate.delete(
      `/organizations/${organizationId}`
    );
    return response.data;
  };

  return {
    createOrganization,
    getAllOrganizations,
    getOrganizationDetails,
    updateOrganization,
    toggleOrganizationStatus,
    regenerateAccessCode,
    deleteOrganization,
  };
};

export const useUserApi = () => {
  const axiosPrivate = useAxiosPrivate();

  /**
   * Récupère les utilisateurs éligibles comme gestionnaires
   * (exclut les utilisateurs avec rôle 'user')
   */
  const getEligibleManagers = async (
    options?: { signal?: AbortSignal }
  ): Promise<SimplifiedUser[]> => {
    try {
      const response = await axiosPrivate.get("/users/managers", {
        signal: options?.signal,
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch eligible managers", error);
      throw error;
    }
  };

  /**
   * Récupère TOUS les membres de l'organisation
   * (sans filtre de rôle, avec tous les détails)
   */
  const getAllOrganizationMembers = async (
    options?: { signal?: AbortSignal }
  ): Promise<UserProfile[]> => {
    try {
      const response = await axiosPrivate.get("/users/organization-members", {
        signal: options?.signal,
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch organization members", error);
      throw error;
    }
  };

  /**
   * Supprime un utilisateur
   */
  const deleteUser = async (
    userId: number,
    options?: { signal?: AbortSignal }
  ): Promise<void> => {
    try {
      await axiosPrivate.delete(`/users/${userId}`, {
        signal: options?.signal,
      });
    } catch (error) {
      console.error("Failed to delete user", error);
      throw error;
    }
  };

  /**
   * Met à jour le rôle d'un utilisateur
   */
  const updateUserRole = async (
    userId: number, 
    newRole: Role,
    options?: { signal?: AbortSignal }
  ): Promise<UserProfile> => {
    try {
      const response = await axiosPrivate.patch(
        `/users/${userId}/role`,
        { role: newRole },
        { signal: options?.signal }
      );
      return response.data;
    } catch (error) {
      console.error("Failed to update user role", error);
      throw error;
    }
  };


/**
   * Bascule le statut de verrouillage d'un utilisateur
   */
  const toggleUserLock = async (
    userId: number,
    options?: { signal?: AbortSignal }
  ): Promise<{
    message: string;
    user: {
      id: number;
      email: string;
      fullName: string;
      isLocked: boolean;
      failedAttempts: number;
    };
  }> => {
    try {
      const response = await axiosPrivate.patch(
        `/users/${userId}/toggle-lock`,
        {},
        { signal: options?.signal }
      );
      return response.data;
    } catch (error) {
      console.error("Failed to toggle user lock status", error);
      throw error;
    }
  };

  const getCurrentUser = async (
    options?: { signal?: AbortSignal }
  ): Promise<{
    id: number;
    credentials: {
      userId: number;
      username: string;
      email: string;
      role: Role;
      accountStatus: {
        isLocked: boolean;
        failedAttempts: number;
        lastLogin: Date | null;
      };
      dates: {
        createdAt: Date;
        updatedAt: Date;
      };
    };
    profile: {
      fullName: string | null;
      phone: string | null;
      address: string | null;
      profilePictureUrl: string | null;
      createdAt: Date;
      updatedAt: Date;
    };
    organization: {
      id: number;
      name: string;
      type: Organization;
      description: string | null;
      address: string | null;
      status: string;
      codeAcces: string;
      createdAt: Date;
      updatedAt: Date;
    };
    stats: {
      projectsManaged: number;
      interventions: number;
      unreadNotifications: number;
    };
    recentProjects: Array<{
      id: number;
      title: string;
      description: string | null;
      startDate: Date | null;
      endDate: Date | null;
      createdAt: Date;
      interventionsCount: number;
    }>;
    recentAttachments: Array<{
      id: number;
      fileName: string | null;
      createdAt: Date;
    }>;
    unreadNotifications: Array<{
      id: number;
      type: NotificationType;
      title: string;
      createdAt: Date;
    }>;
  }> => {
    try {
      const response = await axiosPrivate.get("/users/me", {
        signal: options?.signal,
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch current user data", error);
      throw error;
    }
  };

  const changePassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
    options?: { signal?: AbortSignal }
  ): Promise<{ message: string }> => {
    try {
      const response = await axiosPrivate.patch(
        "/users/change-password",
        { currentPassword, newPassword, confirmPassword },
        { signal: options?.signal }
      );
      return response.data;
    } catch (error) {
      console.error("Failed to change password", error);
      throw error;
    }
  };

/**
   * Met à jour les informations du profil utilisateur, credentials et organisation
   */
  // const updateUserProfile = async (
  //   profileData: {
  //     email?: string;
  //     username?: string;
  //     fullName?: string;
  //     phone?: string;
  //     address?: string;
  //     organizationName?: string;
  //     organizationDescription?: string;
  //     organizationAddress?: string;
  //   },
  //   options?: { signal?: AbortSignal }
  // ): Promise<{
  //   message: string;
  //   data: {
  //     credentials: {
  //       email: string;
  //       username: string;
  //     };
  //     profile: {
  //       fullName: string | null;
  //       phone: string | null;
  //       address: string | null;
  //     };
  //     organization: {
  //       name: string;
  //       description: string | null;
  //       address: string | null;
  //     };
  //   };
  // }> => {
  //   try {
  //     const response = await axiosPrivate.patch(
  //       "/users/update-profile",
  //       profileData,
  //       { signal: options?.signal }
  //     );
  //     return response.data;
  //   } catch (error) {
  //     console.error("Failed to update user profile", error);
  //     throw error;
  //   }
  // };
// Mettez à jour le type pour accepte string | null | undefined
  const updateUserProfile = async (
    profileData: {
      email?: string | null;
      username?: string | null;
      fullName?: string | null;
      phone?: string | null;
      address?: string | null;
      organizationName?: string | null;
      organizationDescription?: string | null;
      organizationAddress?: string | null;
    },
    options?: { signal?: AbortSignal }
  ) => {
    // Filtrer les valeurs null pour ne pas les envoyer à l'API
    const filteredData = Object.fromEntries(
      Object.entries(profileData).filter(([_, value]) => value !== null)
    ) as {
      email?: string;
      username?: string;
      fullName?: string;
      phone?: string;
      address?: string;
      organizationName?: string;
      organizationDescription?: string;
      organizationAddress?: string;
    };

    try {
      const response = await axiosPrivate.patch(
        "/users/update-profile",
        filteredData,
        { signal: options?.signal }
      );
      return response.data;
    } catch (error) {
      console.error("Failed to update user profile", error);
      throw error;
    }
  };
  return {
    getEligibleManagers,
    getAllOrganizationMembers,
    deleteUser,
    updateUserRole,
    toggleUserLock,
    getCurrentUser,
    changePassword,
    updateUserProfile,
  };
};

export const useNotificationApi = () => {
  const axiosPrivate = useAxiosPrivate();

  const getInterventionNotifications = async (
    interventionId: number,
    options?: { signal?: AbortSignal }
  ): Promise<any[]> => {
    const response = await axiosPrivate.get(`/notifications/intervention/${interventionId}`, {
      signal: options?.signal,
    });
    return response.data;
  };

  const markNotificationAsRead = async (notificationId: number): Promise<void> => {
    await axiosPrivate.patch(`/notifications/${notificationId}/read`);
  };

  const markAllNotificationsAsRead = async (interventionId: number): Promise<void> => {
    await axiosPrivate.patch(`/notifications/intervention/${interventionId}/read-all`);
  };

  const deleteNotification = async (notificationId: number): Promise<void> => {
    await axiosPrivate.delete(`/notifications/${notificationId}`);
  };

  const deleteAllNotificationsForIntervention = async (interventionId: number): Promise<void> => {
    await axiosPrivate.delete(`/notifications/intervention/${interventionId}`);
  };

  return {
    getInterventionNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotificationsForIntervention,
  };
};

