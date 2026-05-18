import path from "path";
import "dotenv/config";
import express from "express";
import cors from "cors";
const handleDemo = (req, res) => {
  const response = {
    message: "Hello from Express server"
  };
  res.status(200).json(response);
};
const DEMO_USERS = [
  {
    email: "215019687@mycput.ac.za",
    password: "CPUTdemo!2025",
    role: "admin",
    name: "CPUT Admin"
  },
  {
    email: "student@example.com",
    password: "Student@123",
    role: "user",
    name: "Demo Student"
  }
];
const TOKENS$1 = /* @__PURE__ */ new Map();
const PROFILES = /* @__PURE__ */ new Map();
function createToken(email) {
  const token = Buffer.from(`${email}:${Date.now()}`).toString("base64");
  return token;
}
function getUserFromAuthHeader(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !TOKENS$1.has(token)) return null;
  return TOKENS$1.get(token);
}
const authRouter = express.Router();
authRouter.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const token = createToken(user.email);
  TOKENS$1.set(token, user);
  if (!PROFILES.has(user.email)) {
    PROFILES.set(user.email, {
      email: user.email,
      name: user.name,
      phone: "",
      address: "",
      role: user.role,
      avatarUrl: ""
    });
  }
  const profile = PROFILES.get(user.email);
  return res.json({
    token,
    user: {
      email: profile.email,
      role: profile.role,
      name: profile.name,
      phone: profile.phone,
      address: profile.address,
      avatarUrl: profile.avatarUrl || ""
    }
  });
});
authRouter.get("/me", (req, res) => {
  const user = getUserFromAuthHeader(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const profile = PROFILES.get(user.email) || {
    email: user.email,
    name: user.name,
    phone: "",
    address: "",
    role: user.role
  };
  PROFILES.set(user.email, profile);
  return res.json({ user: profile });
});
authRouter.put("/me", (req, res) => {
  const user = getUserFromAuthHeader(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const { name, phone, address, avatarUrl } = req.body;
  const current = PROFILES.get(user.email) || {
    email: user.email,
    name: user.name,
    phone: "",
    address: "",
    role: user.role,
    avatarUrl: ""
  };
  const updated = {
    ...current,
    name: typeof name === "string" ? name : current.name,
    phone: typeof phone === "string" ? phone : current.phone,
    address: typeof address === "string" ? address : current.address,
    avatarUrl: typeof avatarUrl === "string" ? avatarUrl : current.avatarUrl
  };
  PROFILES.set(user.email, updated);
  return res.json({ user: updated });
});
authRouter.post("/logout", (req, res) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (token) TOKENS$1.delete(token);
  return res.json({ ok: true });
});
let USERS = [
  {
    id: "u100",
    name: "Jane Doe",
    phoneNumber: "+27 42 678 9540",
    email: "janedoe@mycput.ac.za",
    passwordHash: "hashed-password",
    // demo only
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  }
];
let ROUTES = [
  { id: "r1", routeName: "Orchard D6", origin: "CPUT CT Campus", destination: "Orchard D6" },
  { id: "r2", routeName: "Toplin", origin: "CPUT CT Campus", destination: "Toplin" },
  { id: "r3", routeName: "Elite House", origin: "CPUT CT Campus", destination: "Elite House" },
  { id: "r4", routeName: "Wellington", origin: "CPUT CT Campus", destination: "Wellington" },
  { id: "r5", routeName: "Student Junction", origin: "CPUT CT Campus", destination: "Student Junction" },
  { id: "r6", routeName: "Granger Bay", origin: "CPUT CT Campus", destination: "Granger Bay" },
  { id: "r7", routeName: "Mowbray", origin: "CPUT CT Campus", destination: "Mowbray" },
  { id: "r8", routeName: "Harfield", origin: "CPUT CT Campus", destination: "Harfield" },
  { id: "r9", routeName: "Sheriff House", origin: "CPUT CT Campus", destination: "Sheriff House" },
  { id: "r10", routeName: "Theresa Court", origin: "CPUT CT Campus", destination: "Theresa Court" }
];
let SCHEDULES = {
  r1: [
    { id: "s1", routeId: "r1", departureTime: "8:00 AM", busNumber: "Bus 1", frequency: "5 times per day", days: "Mon-Fri" },
    { id: "s2", routeId: "r1", departureTime: "10:30 AM", busNumber: "Bus 2", frequency: "7 times per day", days: "Mon-Fri" },
    { id: "s12", routeId: "r1", departureTime: "2:15 PM", busNumber: "Bus 12", frequency: "3 times per day", days: "Sat-Sun" }
  ],
  r2: [
    { id: "s3", routeId: "r2", departureTime: "9:15 AM", busNumber: "Bus 3", frequency: "9 times per day", days: "Mon-Fri" },
    { id: "s13", routeId: "r2", departureTime: "1:00 PM", busNumber: "Bus 13", frequency: "4 times per day", days: "Mon-Sat" }
  ],
  r3: [
    { id: "s4", routeId: "r3", departureTime: "11:00 AM", busNumber: "Bus 4", frequency: "6 times per day", days: "Mon-Fri" },
    { id: "s14", routeId: "r3", departureTime: "3:30 PM", busNumber: "Bus 14", frequency: "5 times per day", days: "Mon-Fri" }
  ],
  r4: [
    { id: "s5", routeId: "r4", departureTime: "12:30 PM", busNumber: "Bus 5", frequency: "8 times per day", days: "Mon-Fri" },
    { id: "s15", routeId: "r4", departureTime: "4:45 PM", busNumber: "Bus 15", frequency: "3 times per day", days: "Mon-Fri" }
  ],
  r5: [
    { id: "s6", routeId: "r5", departureTime: "7:45 AM", busNumber: "Bus 6", frequency: "6 times per day", days: "Mon-Fri" },
    { id: "s16", routeId: "r5", departureTime: "5:15 PM", busNumber: "Bus 16", frequency: "2 times per day", days: "Sat-Sun" }
  ],
  r6: [
    { id: "s7", routeId: "r6", departureTime: "8:45 AM", busNumber: "Bus 7", frequency: "6 times per day", days: "Mon-Fri" },
    { id: "s17", routeId: "r6", departureTime: "2:00 PM", busNumber: "Bus 17", frequency: "4 times per day", days: "Mon-Fri" }
  ],
  r7: [
    { id: "s8", routeId: "r7", departureTime: "10:15 AM", busNumber: "Bus 8", frequency: "5 times per day", days: "Mon-Fri" },
    { id: "s18", routeId: "r7", departureTime: "6:00 PM", busNumber: "Bus 18", frequency: "2 times per day", days: "Mon-Sun" }
  ],
  r8: [
    { id: "s9", routeId: "r8", departureTime: "12:20 PM", busNumber: "Bus 9", frequency: "5 times per day", days: "Mon-Fri" },
    { id: "s19", routeId: "r8", departureTime: "3:15 PM", busNumber: "Bus 19", frequency: "3 times per day", days: "Mon-Fri" }
  ],
  r9: [
    { id: "s10", routeId: "r9", departureTime: "4:00 PM", busNumber: "Bus 10", frequency: "4 times per day", days: "Mon-Fri" },
    { id: "s20", routeId: "r9", departureTime: "8:30 AM", busNumber: "Bus 20", frequency: "3 times per day", days: "Sat-Sun" }
  ],
  r10: [
    { id: "s11", routeId: "r10", departureTime: "5:30 PM", busNumber: "Bus 11", frequency: "3 times per day", days: "Mon-Fri" },
    { id: "s21", routeId: "r10", departureTime: "9:00 AM", busNumber: "Bus 21", frequency: "4 times per day", days: "Mon-Sat" }
  ]
};
let MAP_ROUTES = ROUTES.map((r) => ({
  id: r.id,
  routeName: r.routeName,
  stops: [
    { name: r.origin, lat: -33.9258, lng: 18.4232 },
    { name: r.destination, lat: -33.97, lng: 18.6021 }
  ]
}));
let NOTIFICATIONS = [
  { id: "n1", title: "Shuttle 101 arriving in 5 minutes", body: "CPUT CT Campus ↔ Orchard D6", time: "08:00", status: "unread" },
  { id: "n2", title: "Shuttle 105 left 3 minutes ago", body: "CPUT CT Campus ↔ Bellville", time: "08:10", status: "unread" },
  { id: "n3", title: "Shuttle 103 is delayed", body: "Bellville ↔ Toplin", time: "08:15", status: "read" }
];
const TOKENS = /* @__PURE__ */ new Map();
function mkToken(uid) {
  return Buffer.from(`${uid}:${Date.now()}`).toString("base64");
}
const restRouter = express.Router();
restRouter.use(express.json({ limit: "10mb" }));
restRouter.post("/auth/signup", (req, res) => {
  const { name, phoneNumber, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: "Missing required fields" });
  if (USERS.find((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: "Email already exists" });
  }
  const user = {
    id: `u${Math.floor(Math.random() * 1e5)}`,
    name,
    phoneNumber: phoneNumber || "",
    email,
    passwordHash: `hash:${password}`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  USERS.push(user);
  res.status(201).json({ id: user.id });
});
restRouter.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = USERS.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || user.passwordHash !== `hash:${password}`) return res.status(401).json({ error: "Invalid credentials" });
  const token = mkToken(user.id);
  TOKENS.set(token, user.id);
  res.json({ token, user: { id: user.id, name: user.name, phoneNumber: user.phoneNumber, email: user.email, createdAt: user.createdAt } });
});
restRouter.post("/auth/logout", (req, res) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (token) TOKENS.delete(token);
  res.json({ ok: true });
});
restRouter.get("/dashboard", (_req, res) => {
  res.json({
    summary: { routes: ROUTES.length, notifications: NOTIFICATIONS.length, users: USERS.length },
    recentNotifications: NOTIFICATIONS.slice(0, 5)
  });
});
restRouter.get("/profile/:id", (req, res) => {
  const user = USERS.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "Not found" });
  res.json(user);
});
restRouter.put("/profile/:id", (req, res) => {
  const idx = USERS.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  const { name, phoneNumber } = req.body || {};
  USERS[idx] = { ...USERS[idx], name: name ?? USERS[idx].name, phoneNumber: phoneNumber ?? USERS[idx].phoneNumber };
  res.json(USERS[idx]);
});
restRouter.get("/routes", (_req, res) => res.json(ROUTES));
restRouter.get("/routes/schedules", (_req, res) => {
  const all = ROUTES.flatMap((r) => {
    const list = SCHEDULES[r.id] || [];
    return list.map((s) => ({
      routeId: r.id,
      routeName: r.routeName,
      origin: r.origin,
      destination: r.destination,
      departureTime: s.departureTime,
      busNumber: s.busNumber,
      frequency: s.frequency,
      days: s.days
    }));
  });
  res.json(all);
});
restRouter.get("/routes/:id", (req, res) => {
  const route = ROUTES.find((r) => r.id === req.params.id);
  if (!route) return res.status(404).json({ error: "Not found" });
  res.json(route);
});
restRouter.get("/routes/:id/schedules", (req, res) => {
  const list = SCHEDULES[req.params.id] || [];
  res.json(list);
});
restRouter.get("/map/routes", (_req, res) => res.json(MAP_ROUTES));
restRouter.get("/notifications", (_req, res) => res.json(NOTIFICATIONS));
restRouter.patch("/notifications/:id/status", (req, res) => {
  const { status } = req.body || {};
  const idx = NOTIFICATIONS.findIndex((n) => n.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  if (!["read", "unread"].includes(status)) return res.status(400).json({ error: "Invalid status" });
  NOTIFICATIONS[idx] = { ...NOTIFICATIONS[idx], status };
  res.json(NOTIFICATIONS[idx]);
});
function createServer() {
  const app2 = express();
  app2.use(cors());
  app2.use(express.json({ limit: "10mb" }));
  app2.use(express.urlencoded({ extended: true, limit: "10mb" }));
  app2.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });
  app2.get("/api/demo", handleDemo);
  app2.use("/api/auth", authRouter);
  app2.use("/api", restRouter);
  return app2;
}
const app = createServer();
const __dirname = import.meta.dirname;
const distPath = path.join(__dirname, "../spa");
app.use(express.static(distPath));
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/health")) {
    return res.status(404).json({ error: "API endpoint not found" });
  }
  res.sendFile(path.join(distPath, "index.html"));
});
export {
  app as default
};
//# sourceMappingURL=node-build.mjs.map
