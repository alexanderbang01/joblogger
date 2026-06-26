import { PrismaClient, ApplicationStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@jobtracker.app" },
    update: {},
    create: { name: "Alex Demo", email: "demo@jobtracker.app", password },
  });

  await prisma.jobApplication.deleteMany({ where: { userId: user.id } });

  const apps: {
    company: string;
    jobTitle: string;
    location?: string;
    salaryRange?: string;
    contactPerson?: string;
    nextStep?: string;
    followUpDate?: Date;
    jobLink?: string;
    status: ApplicationStatus;
    dateApplied: Date;
    notes?: string;
  }[] = [
    {
      company: "Stripe",
      jobTitle: "Senior Software Engineer",
      location: "San Francisco, CA (Remote)",
      salaryRange: "$180k - $220k",
      contactPerson: "Sarah Chen (Recruiter)",
      nextStep: "Technical Interview",
      followUpDate: new Date(Date.now() + 2 * 86400000),
      jobLink: "https://stripe.com/jobs",
      status: "INTERVIEW",
      dateApplied: new Date("2026-06-10"),
      notes: "Great first call with Sarah. Strong culture fit. Technical interview involves system design.",
    },
    {
      company: "Linear",
      jobTitle: "Frontend Engineer",
      location: "Remote",
      salaryRange: "$150k - $180k",
      contactPerson: "Marcus Lee",
      nextStep: "Awaiting response",
      jobLink: "https://linear.app/jobs",
      status: "APPLIED",
      dateApplied: new Date("2026-06-14"),
      notes: "Love the product. Applied through their website.",
    },
    {
      company: "Vercel",
      jobTitle: "Full Stack Engineer",
      location: "New York, NY (Hybrid)",
      salaryRange: "$160k - $200k",
      contactPerson: "Jordan Kim",
      nextStep: "Negotiate offer",
      followUpDate: new Date(Date.now() + 5 * 86400000),
      jobLink: "https://vercel.com/careers",
      status: "OFFER",
      dateApplied: new Date("2026-05-28"),
      notes: "Received offer letter. Negotiating equity and signing bonus.",
    },
    {
      company: "Notion",
      jobTitle: "Software Engineer",
      location: "San Francisco, CA",
      salaryRange: "$140k - $170k",
      status: "REJECTED",
      dateApplied: new Date("2026-05-20"),
      notes: "Got to the final round but rejected after culture fit interview.",
    },
    {
      company: "Raycast",
      jobTitle: "React Native Engineer",
      location: "Remote (EU)",
      salaryRange: "$120k - $150k",
      status: "SAVED",
      dateApplied: new Date("2026-06-20"),
      notes: "Bookmarked to apply this week.",
    },
    {
      company: "Figma",
      jobTitle: "Product Engineer",
      location: "San Francisco, CA",
      salaryRange: "$170k - $210k",
      jobLink: "https://figma.com/careers",
      status: "APPLIED",
      dateApplied: new Date("2026-06-18"),
    },
    {
      company: "Loom",
      jobTitle: "Backend Engineer",
      location: "Remote",
      contactPerson: "Taylor Smith",
      nextStep: "Second round interview",
      followUpDate: new Date(Date.now() + 1 * 86400000),
      status: "INTERVIEW",
      dateApplied: new Date("2026-06-05"),
      notes: "Second round scheduled for next week. Prepare system design.",
    },
    {
      company: "Resend",
      jobTitle: "Developer Experience Engineer",
      location: "Remote",
      salaryRange: "$130k - $160k",
      status: "SAVED",
      dateApplied: new Date("2026-06-22"),
      notes: "Looks like a great fit for my background in DevEx.",
    },
  ];

  for (const app of apps) {
    const created = await prisma.jobApplication.create({
      data: { userId: user.id, ...app },
    });
    await prisma.activityLog.create({
      data: { applicationId: created.id, userId: user.id, action: "created", toStatus: app.status },
    });
  }

  console.log(`Seeded ${apps.length} applications for ${user.email}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
