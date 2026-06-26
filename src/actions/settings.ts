"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

async function getSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session;
}

export async function updateProfile(input: { name: string; email: string }) {
  const session = await getSession();
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (!name) return { success: false, error: "Name is required." };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { success: false, error: "Enter a valid email address." };

  // Check email is not taken by a different account
  if (email !== session.user.email) {
    const taken = await db.user.findUnique({ where: { email } });
    if (taken) return { success: false, error: "That email is already in use." };
  }

  await db.user.update({
    where: { id: session.user.id },
    data: { name, email },
  });

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updatePassword(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  const session = await getSession();

  if (input.newPassword.length < 8)
    return { success: false, error: "New password must be at least 8 characters." };

  if (input.newPassword !== input.confirmPassword)
    return { success: false, error: "Passwords don't match." };

  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (!user) return { success: false, error: "User not found." };

  const valid = await bcrypt.compare(input.currentPassword, user.password);
  if (!valid) return { success: false, error: "Current password is incorrect." };

  const hashed = await bcrypt.hash(input.newPassword, 12);
  await db.user.update({ where: { id: session.user.id }, data: { password: hashed } });

  return { success: true };
}

export async function deleteAllApplications() {
  const session = await getSession();

  await db.jobApplication.deleteMany({ where: { userId: session.user.id } });

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  revalidatePath("/activity");
  revalidatePath("/analytics");
  revalidatePath("/calendar");
  return { success: true };
}

export async function getProfileData() {
  const session = await getSession();
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, createdAt: true },
  });
  const appCount = await db.jobApplication.count({ where: { userId: session.user.id } });
  return { user, appCount };
}
