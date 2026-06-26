"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function register(input: RegisterInput): Promise<ActionResult> {
  const { name, email, password } = input;

  if (!name || !email || !password) {
    return { success: false, error: "All fields are required." };
  }

  if (password.length < 8) {
    return { success: false, error: "Password must be at least 8 characters." };
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "An account with this email already exists." };
  }

  const hashed = await bcrypt.hash(password, 12);
  await db.user.create({
    data: { name, email, password: hashed },
  });

  return { success: true };
}
