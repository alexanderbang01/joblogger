"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { EventType } from "@prisma/client";

async function getSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session;
}

export async function createCalendarEvent(input: {
  title: string;
  date: string;
  allDay: boolean;
  type: EventType;
  description?: string;
  applicationId?: string;
}) {
  const session = await getSession();

  await db.calendarEvent.create({
    data: {
      userId: session.user.id,
      title: input.title.trim(),
      date: new Date(input.date),
      allDay: input.allDay,
      type: input.type,
      description: input.description?.trim() || null,
      applicationId: input.applicationId || null,
    },
  });

  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteCalendarEvent(id: string) {
  const session = await getSession();

  const event = await db.calendarEvent.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!event) return { success: false, error: "Event not found." };

  await db.calendarEvent.delete({ where: { id } });

  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getCalendarEvents() {
  const session = await getSession();

  return db.calendarEvent.findMany({
    where: { userId: session.user.id },
    include: { application: { select: { company: true, jobTitle: true } } },
    orderBy: { date: "asc" },
  });
}
