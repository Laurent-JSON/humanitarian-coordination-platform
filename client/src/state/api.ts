import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export enum NotificationType {
  DUPLICATION_WARNING = "DUPLICATION_WARNING",
  NEW_INTERVENTION = "NEW_INTERVENTION", 
  DATA_UPDATE = "DATA_UPDATE",
  SYSTEM_ALERT = "SYSTEM_ALERT"
}

export interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  interventionId?: number;
  zoneId?: number;
  userId?: number;
  organizationId?: number;
}

export interface Project {
  id: number;
  title: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  projectOwnerId: number;
  organizationId: number;
  createdAt: string;
  updatedAt: string;
  
  projectOwner?: UserProfile;
  organization?: Organization;
  stats?: {
    interventionsCount: number;
    zonesCovered: number;
    totalDaysOfIntervention: number;
    isActive: boolean;
    progress: number;
  };
}

export interface ChangeOwnerResponse {
  message: string;
  project: {
    id: number;
    title: string;
    newOwner: {
      id: number;
      fullName: string;
      profilePictureUrl?: string;
      userCredential: {
        email: string;
      };
    };
  };
}

export enum PriorityLevel {
  emergency = "emergency",
  critical = "critical",
  high = "high",
  medium = "medium",
  low = "low",
}

export enum InterventionStatus {
  planned = "planned",
  ongoing = "ongoing",
  under_review = "under_review",
  completed = "completed",
}

export interface Indicator {
  id: number;
  name: string;
  value: number;
  unit?: string;
  interventionId: number;
}

export interface Attachment {
  id: number;
  fileURL: string;
  fileName: string;
  taskId: number;
  uploadedById: number;
}

export interface Intervention {
  comments: any;
  id: number;
  title: string;
  description?: string;
  status: InterventionStatus;
  priorityLevel: PriorityLevel;
  needs?: string;
  tags?: string;
  startDate?: string;
  endDate?: string;
  projectId: number;
  zoneId: number;
  
  zone?: Zone;
  indicators?: Indicator[];
  attachments?: Attachment[];
  notifications?: Notification[];
}

export type Zone = {
  id: number;
  name: string;
  type: "site" | "camp" | "community";
  imageUrl: string;
  priorityLevel: "low" | "medium" | "high"| "critical" | "emergency";
  securityLevel: "unknown" | "secure" | "moderate" | "high_risk" | "no_access";
  accessibility: "unknown" | "fully_accessible" | "partially_accessible" | "inaccessible";
  mainNeeds: string[];
  affectedPopulation: number | null;
  createdAt: string;
  updatedAt: string;
  interventions: {
    id: number;
    title: string;
    description: string;
    status: string;
    priorityLevel: string;
    needs: string[];
    tags: string[];
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
    indicators: {
      id: number;
      name: string;
      value: number;
      unit: string;
    }[];
    attachments: {
      id: number;
      fileURL: string;
      fileName: string;
      createdAt: string;
    }[];
    project: {
      id: number;
      title: string;
      organization: {
        id: number;
        name: string;
        type: string;
        status: string;
      };
    };
  }[];
};

export type Role = 'user' | 'manager' | 'admin' | 'superadmin';

export interface UserCredential {
  id: number;
  email: string;
  username: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
  lastLogin: string;
  isLocked: boolean;
  failedAttempts: number;
}

export interface UserProfile {
  id: number;
  fullName: string;
  phone?: string;
  address?: string;
  profilePictureUrl?: string;
  organizationId: number;
  userCredentialId: number;
  createdAt: string;
  updatedAt: string;
  
  // Relations optionnelles
  userCredential?: UserCredential;
  organization?: Organization;
}

export interface Organization {
  id: number;
  name: string;
  description?: string;
  address?: string;
  type: 'COORDINATOR' | 'IMPLEMENTER' | 'DONOR' | 'GOVERNMENT';
  codeAcces?: string;
  status: 'active' | 'suspended';
  createdAt: string;
  updatedAt: string;
}

export interface SimplifiedUser {
  id: number;
  fullName: string;
  role: string;
  profilePictureUrl?: string;
}

export const api = createApi({
  baseQuery: fetchBaseQuery({baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}),
  reducerPath: "api",
  tagTypes: ["Projects", "Interventions"],
  endpoints: (build) => ({
    getProjects: build.query<Project[], void>({
      query: () => "projects",
      providesTags: ["Projects"],
    }),
    createProject: build.mutation<Project, Partial<Project>>({
      query: (project) => ({
        url: "projects",
        method: "POST",
        body: project,
      }),
      invalidatesTags: ["Projects"],
    }),
    getInterventions: build.query<Intervention[], { projectId: number }>({
      query: ({ projectId }) => `interventions?projectId=${projectId}`,
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: "Interventions" as const, id }))
          : [{ type: "Interventions" as const }],
    }),
    
    createIntervention: build.mutation<Intervention, Partial<Intervention>>({
      query: (intervention) => ({
        url: "interventions",
        method: "POST",
        body: intervention,
      }),
      invalidatesTags: ["Interventions"],
    }),
    
    updateInterventionStatus: build.mutation<Intervention, { interventionId: number; status: string }>({
      query: ({ interventionId, status }) => ({
        url: `interventions/${interventionId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { interventionId }) => [
        { type: "Interventions", id: interventionId },
      ],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useCreateProjectMutation,
  useGetInterventionsQuery,
  useCreateInterventionMutation,
  useUpdateInterventionStatusMutation,
} = api;
