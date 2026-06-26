import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_CONFIG } from "@/lib/utils";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const applications = await db.jobApplication.findMany({
    where: { userId: session.user.id },
    orderBy: { dateApplied: "desc" },
  });

  const header = ["Company", "Job Title", "Status", "Date Applied", "Job Link", "Notes"];
  const rows = applications.map((app) => [
    `"${app.company.replace(/"/g, '""')}"`,
    `"${app.jobTitle.replace(/"/g, '""')}"`,
    `"${STATUS_CONFIG[app.status].label}"`,
    `"${new Date(app.dateApplied).toLocaleDateString("en-US")}"`,
    `"${(app.jobLink ?? "").replace(/"/g, '""')}"`,
    `"${(app.notes ?? "").replace(/"/g, '""')}"`,
  ]);

  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="job-applications-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
