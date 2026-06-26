"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function getActivityLogs(limit = 100) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  return db.activityLog.findMany({
    where: { userId: session.user.id },
    include: {
      application: {
        select: {
          id: true,
          company: true,
          jobTitle: true,
          jobLink: true,
          location: true,
          salaryRange: true,
          contactPerson: true,
          nextStep: true,
          followUpDate: true,
          status: true,
          dateApplied: true,
          notes: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
