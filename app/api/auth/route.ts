import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  authenticateEmailUser,
  registerEmailUser,
  upsertGoogleUser,
} from "@/lib/user-store";
import type { UserProfile } from "@/lib/types";

const SESSION_COOKIE = "jet_user_session";

function encodeSession(user: UserProfile): string {
  return Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
}

function decodeSession(raw: string): UserProfile | null {
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (parsed && parsed.email && parsed.name) return parsed as UserProfile;
  } catch {
    // ignore invalid cookie
  }
  return null;
}

export async function GET() {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  const user = raw ? decodeSession(raw) : null;
  return Response.json({ user });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action as string;
    const store = await cookies();

    if (action === "logout") {
      store.delete(SESSION_COOKIE);
      return Response.json({ user: null });
    }

    if (action === "register") {
      const { name, email, phone, password } = body;
      if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
        return Response.json(
          { error: "Name, valid email, and password (6+ chars) are required." },
          { status: 400 }
        );
      }
      const res = await registerEmailUser({ name, email, phone, password });
      if (res.error || !res.user) {
        return Response.json({ error: res.error || "Registration failed." }, { status: 400 });
      }
      store.set(SESSION_COOKIE, encodeSession(res.user), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return Response.json({ user: res.user }, { status: 201 });
    }

    if (action === "login") {
      const { email, password } = body;
      if (!email?.trim() || !password) {
        return Response.json(
          { error: "Email and password are required." },
          { status: 400 }
        );
      }
      const res = await authenticateEmailUser({ email, password });
      if (res.error || !res.user) {
        return Response.json({ error: res.error || "Invalid credentials." }, { status: 401 });
      }
      store.set(SESSION_COOKIE, encodeSession(res.user), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return Response.json({ user: res.user });
    }

    if (action === "google") {
      const name = (body.name as string)?.trim() || "Google Traveler";
      const email = (body.email as string)?.trim() || "traveler@gmail.com";
      const user = await upsertGoogleUser({ name, email });
      store.set(SESSION_COOKIE, encodeSession(user), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return Response.json({ user });
    }

    return Response.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
}
