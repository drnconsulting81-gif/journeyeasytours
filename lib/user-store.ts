import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { UserProfile } from "./types";

interface StoredUser extends UserProfile {
  passwordHash?: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const memoryUsers: StoredUser[] = [];

function hashPassword(pw: string): string {
  return crypto.createHash("sha256").update(pw).digest("hex");
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "JE";
}

async function readUsers(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // file may not exist yet
  }
  return memoryUsers;
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  memoryUsers.splice(0, memoryUsers.length, ...users);
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
  } catch {
    // read-only fallback
  }
}

function toPublicUser(u: StoredUser): UserProfile {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    provider: u.provider,
    avatarInitials: u.avatarInitials,
    createdAt: u.createdAt,
  };
}

export async function registerEmailUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<{ user?: UserProfile; error?: string }> {
  const users = await readUsers();
  const cleanEmail = input.email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { error: "An account with this email already exists. Please log in." };
  }

  const created: StoredUser = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email: cleanEmail,
    phone: input.phone?.trim(),
    provider: "email",
    avatarInitials: makeInitials(input.name),
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(input.password),
  };

  await writeUsers([created, ...users]);
  return { user: toPublicUser(created) };
}

export async function authenticateEmailUser(input: {
  email: string;
  password: string;
}): Promise<{ user?: UserProfile; error?: string }> {
  const users = await readUsers();
  const cleanEmail = input.email.trim().toLowerCase();
  const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!found || !found.passwordHash) {
    return { error: "Invalid email or password." };
  }
  if (found.passwordHash !== hashPassword(input.password)) {
    return { error: "Invalid email or password." };
  }
  return { user: toPublicUser(found) };
}

export async function upsertGoogleUser(input: {
  name: string;
  email: string;
}): Promise<UserProfile> {
  const users = await readUsers();
  const cleanEmail = input.email.trim().toLowerCase();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) return toPublicUser(existing);

  const created: StoredUser = {
    id: `usr-g-${Date.now()}`,
    name: input.name.trim(),
    email: cleanEmail,
    provider: "google",
    avatarInitials: makeInitials(input.name),
    createdAt: new Date().toISOString(),
  };
  await writeUsers([created, ...users]);
  return toPublicUser(created);
}
