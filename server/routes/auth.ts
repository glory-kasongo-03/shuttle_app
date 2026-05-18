import express from "express";
import type { Request, Response } from "express";

interface DemoUser {
  email: string;
  password: string;
  role: "admin" | "user";
  name: string;
}

interface UserProfile {
  email: string;
  name: string;
  phone: string;
  address: string;
  role: "admin" | "user";
  avatarUrl?: string;
}

// Demo users for local development only
const DEMO_USERS: DemoUser[] = [
  {
    email: "215019687@mycput.ac.za",
    password: "CPUTdemo!2025",
    role: "admin",
    name: "CPUT Admin",
  },
  {
    email: "student@example.com",
    password: "Student@123",
    role: "user",
    name: "Demo Student",
  },
];

const TOKENS = new Map<string, DemoUser>();
const PROFILES = new Map<string, UserProfile>();

function createToken(email: string) {
  const token = Buffer.from(`${email}:${Date.now()}`).toString("base64");
  return token;
}

function getUserFromAuthHeader(req: Request): DemoUser | null {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !TOKENS.has(token)) return null;
  return TOKENS.get(token)!;
}

export const authRouter = express.Router();

authRouter.post("/login", (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = createToken(user.email);
  TOKENS.set(token, user);

  if (!PROFILES.has(user.email)) {
    PROFILES.set(user.email, {
      email: user.email,
      name: user.name,
      phone: "",
      address: "",
      role: user.role,
      avatarUrl: "",
    });
  }

  const profile = PROFILES.get(user.email)!;

  return res.json({
    token,
    user: {
      email: profile.email,
      role: profile.role,
      name: profile.name,
      phone: profile.phone,
      address: profile.address,
      avatarUrl: profile.avatarUrl || "",
    },
  });
});

authRouter.get("/me", (req: Request, res: Response) => {
  const user = getUserFromAuthHeader(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const profile = PROFILES.get(user.email) || {
    email: user.email,
    name: user.name,
    phone: "",
    address: "",
    role: user.role,
  };
  PROFILES.set(user.email, profile);
  return res.json({ user: profile });
});

authRouter.put("/me", (req: Request, res: Response) => {
  const user = getUserFromAuthHeader(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const { name, phone, address, avatarUrl } = req.body as Partial<UserProfile>;
  const current = PROFILES.get(user.email) || {
    email: user.email,
    name: user.name,
    phone: "",
    address: "",
    role: user.role,
    avatarUrl: "",
  };
  const updated: UserProfile = {
    ...current,
    name: typeof name === "string" ? name : current.name,
    phone: typeof phone === "string" ? phone : current.phone,
    address: typeof address === "string" ? address : current.address,
    avatarUrl: typeof avatarUrl === "string" ? avatarUrl : current.avatarUrl,
  };
  PROFILES.set(user.email, updated);
  return res.json({ user: updated });
});

authRouter.post("/logout", (req: Request, res: Response) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (token) TOKENS.delete(token);
  return res.json({ ok: true });
});
