export function getDisplayName(): string {
  try {
    const raw = localStorage.getItem("auth");
    const parsed = raw ? JSON.parse(raw) : null;
    const profile = parsed?.user || parsed;
    const nameFromProfile = (profile?.name || "").trim();
    const email = profile?.email || "";
    const isJustAdmin = /^admin$/i.test(nameFromProfile);
    const displayName = isJustAdmin || !nameFromProfile ? (String(email).split("@")[0] || "User") : nameFromProfile.split(" ")[0];
    return displayName;
  } catch {
    return "User";
  }
}
