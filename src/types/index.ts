import { ApplicationStatus, EventType } from "@prisma/client";

export type { ApplicationStatus, EventType };

export interface JobApplication {
  id: string;
  userId: string;
  company: string;
  jobTitle: string;
  jobLink: string | null;
  location: string | null;
  salaryRange: string | null;
  contactPerson: string | null;
  nextStep: string | null;
  followUpDate: Date | null;
  status: ApplicationStatus;
  dateApplied: Date;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  date: Date;
  allDay: boolean;
  type: EventType;
  applicationId: string | null;
  createdAt: Date;
  application: { company: string; jobTitle: string } | null;
}

export interface ActivityLog {
  id: string;
  applicationId: string;
  userId: string;
  action: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus | null;
  notes: string | null;
  createdAt: Date;
  application: {
    id: string;
    company: string;
    jobTitle: string;
    jobLink: string | null;
    location: string | null;
    salaryRange: string | null;
    contactPerson: string | null;
    nextStep: string | null;
    followUpDate: Date | null;
    status: ApplicationStatus;
    dateApplied: Date;
    notes: string | null;
  };
}

export interface DashboardStats {
  total: number;
  applied: number;
  interviews: number;
  offers: number;
  rejected: number;
  saved: number;
  responseRate: number;
}

export interface ApplicationFormData {
  company: string;
  jobTitle: string;
  jobLink?: string;
  location?: string;
  salaryRange?: string;
  contactPerson?: string;
  nextStep?: string;
  followUpDate?: string;
  status: ApplicationStatus;
  dateApplied: string;
  notes?: string;
}
