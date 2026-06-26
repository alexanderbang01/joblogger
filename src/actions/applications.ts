"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApplicationStatus } from "@prisma/client";

interface ApplicationInput {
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

interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

async function getSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session;
}

function clean(s?: string) {
  return s?.trim() || null;
}

export async function createApplication(input: ApplicationInput): Promise<ActionResult> {
  const session = await getSession();

  const app = await db.jobApplication.create({
    data: {
      userId: session.user.id,
      company: input.company.trim(),
      jobTitle: input.jobTitle.trim(),
      jobLink: clean(input.jobLink),
      location: clean(input.location),
      salaryRange: clean(input.salaryRange),
      contactPerson: clean(input.contactPerson),
      nextStep: clean(input.nextStep),
      followUpDate: input.followUpDate ? new Date(input.followUpDate) : null,
      status: input.status,
      dateApplied: new Date(input.dateApplied),
      notes: clean(input.notes),
    },
  });

  await db.activityLog.create({
    data: {
      applicationId: app.id,
      userId: session.user.id,
      action: "created",
      toStatus: input.status,
    },
  });

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  return { success: true };
}

export async function updateApplication(
  id: string,
  input: Partial<ApplicationInput>
): Promise<ActionResult> {
  const session = await getSession();

  const existing = await db.jobApplication.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!existing) return { success: false, error: "Application not found." };

  const statusChanged = input.status && input.status !== existing.status;

  const updated = await db.jobApplication.update({
    where: { id },
    data: {
      ...(input.company && { company: input.company.trim() }),
      ...(input.jobTitle && { jobTitle: input.jobTitle.trim() }),
      jobLink: input.jobLink !== undefined ? clean(input.jobLink) : undefined,
      location: input.location !== undefined ? clean(input.location) : undefined,
      salaryRange: input.salaryRange !== undefined ? clean(input.salaryRange) : undefined,
      contactPerson: input.contactPerson !== undefined ? clean(input.contactPerson) : undefined,
      nextStep: input.nextStep !== undefined ? clean(input.nextStep) : undefined,
      followUpDate: input.followUpDate !== undefined
        ? (input.followUpDate ? new Date(input.followUpDate) : null)
        : undefined,
      ...(input.status && { status: input.status }),
      ...(input.dateApplied && { dateApplied: new Date(input.dateApplied) }),
      notes: input.notes !== undefined ? clean(input.notes) : undefined,
    },
  });

  await db.activityLog.create({
    data: {
      applicationId: id,
      userId: session.user.id,
      action: statusChanged ? "status_changed" : "updated",
      fromStatus: statusChanged ? existing.status : null,
      toStatus: statusChanged ? updated.status : null,
    },
  });

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  return { success: true };
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  const session = await getSession();

  const existing = await db.jobApplication.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!existing) return { success: false, error: "Application not found." };

  await db.jobApplication.delete({ where: { id } });

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  return { success: true };
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<ActionResult> {
  return updateApplication(id, { status });
}

export async function getApplications(filters?: {
  status?: ApplicationStatus;
  search?: string;
}) {
  const session = await getSession();

  return db.jobApplication.findMany({
    where: {
      userId: session.user.id,
      ...(filters?.status && { status: filters.status }),
      ...(filters?.search && {
        OR: [
          { company: { contains: filters.search, mode: "insensitive" } },
          { jobTitle: { contains: filters.search, mode: "insensitive" } },
          { location: { contains: filters.search, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { dateApplied: "desc" },
  });
}

export async function getDashboardStats() {
  const session = await getSession();

  const counts = await db.jobApplication.groupBy({
    by: ["status"],
    where: { userId: session.user.id },
    _count: { _all: true },
  });

  const statsMap = Object.fromEntries(
    counts.map((c) => [c.status, c._count._all])
  ) as Partial<Record<ApplicationStatus, number>>;

  const total = Object.values(statsMap).reduce((a, b) => a + (b ?? 0), 0);
  const applied = statsMap.APPLIED ?? 0;
  const interviews = statsMap.INTERVIEW ?? 0;
  const offers = statsMap.OFFER ?? 0;
  const rejected = statsMap.REJECTED ?? 0;

  const responseRate = applied > 0 ? Math.round((interviews / applied) * 100) : 0;

  return {
    total,
    saved: statsMap.SAVED ?? 0,
    applied,
    interviews,
    offers,
    rejected,
    responseRate,
  };
}

export async function getApplicationsOverTime() {
  const session = await getSession();

  const apps = await db.jobApplication.findMany({
    where: { userId: session.user.id },
    select: { dateApplied: true },
    orderBy: { dateApplied: "asc" },
  });

  const monthMap: Record<string, number> = {};
  apps.forEach(({ dateApplied }) => {
    const key = new Date(dateApplied).toLocaleDateString("en-US", { month: "short", year: "numeric" });
    monthMap[key] = (monthMap[key] ?? 0) + 1;
  });

  return Object.entries(monthMap).map(([month, count]) => ({ month, count }));
}
