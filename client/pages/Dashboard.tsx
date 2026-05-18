import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { UpdateProfileRequest, UserProfile } from "@shared/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, LayoutDashboard, User, Map, Calendar, Route, LogOut, Edit, X, Search } from "lucide-react";
import Schedule from "./Schedule";
import Routes from "./Routes";
import Notifications from "./Notifications";
import LiveMap from "./LiveMap";
import { MapWidget, shuttleMarkers } from "./LiveMap";
import { getJSON } from "@/lib/api";
import { getDisplayName } from "@/lib/auth";
import { formatJohannesburgDate } from "@/lib/utils";

// Dashboard content components
function DashboardContent() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [routes, setRoutes] = useState<{ id: string; routeName: string }[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getJSON<{ id: string; routeName: string }[]>("/api/routes");
        setRoutes(data);
      } catch {}
    })();
  }, []);

  // Notifications state and sync with Notifications page/localStorage/API
  const [notifs, setNotifs] = useState<Array<{ id: string; title: string; description?: string; time?: string; isRead?: boolean }>>([]);
  const dateLabel = formatJohannesburgDate();
  useEffect(() => {
    const load = async () => {
      try {
        const raw = localStorage.getItem("notifications");
        if (raw) {
          setNotifs(JSON.parse(raw));
        } else {
          const list = await fetch("/api/notifications").then((r) => (r.ok ? r.json() : []));
          const mapped = Array.isArray(list)
            ? list.map((n: any) => ({ id: n.id, title: n.title, description: n.body, time: n.time, isRead: n.status === "read" }))
            : [];
          setNotifs(mapped);
        }
      } catch {}
    };
    load();
    const handler = () => {
      try {
        const raw = localStorage.getItem("notifications");
        if (raw) setNotifs(JSON.parse(raw));
      } catch {}
    };
    window.addEventListener("notifications:updated", handler as any);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("notifications:updated", handler as any);
      window.removeEventListener("storage", handler);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Welcome, {getDisplayName()}</h1>
          <p className="text-sm text-gray-600">{dateLabel}</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-medium mb-4">Dashboard</h2>

            {/* Actions + Search */}
            <div className="flex items-center gap-3 flex-nowrap overflow-x-auto mb-4">
              <Button className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap" onClick={() => navigate("/dashboard?view=routes")}>
                View Routes
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap" onClick={() => navigate("/dashboard?view=map")}>
                Map
              </Button>
              <div className="relative max-w-md flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  placeholder="Search routes or shuttles..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-white border-gray-300 h-10"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Notifications</h3>
                <div className="mt-2 space-y-2">
                  {notifs.length === 0 && (
                    <div className="text-sm text-gray-500">No notifications</div>
                  )}
                  {notifs.slice(0, 3).map((n) => (
                    <div key={n.id} className="bg-white p-3 rounded border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${n.isRead ? "bg-gray-400" : "bg-red-500"}`} />
                        <span className="text-sm">{n.title}</span>
                      </div>
                      {n.isRead ? (
                        <Badge variant="secondary" className="bg-gray-100 text-gray-800">Read</Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-red-100 text-red-800">Unread</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium">Routes</h3>
                <div className="mt-2 space-y-2">
                  {routes.slice(0,3).map((r, idx) => (
                    <button
                      key={idx}
                      onClick={() => navigate(`/dashboard?view=schedule&route=${encodeURIComponent(r.routeName)}`)}
                      className="w-full text-left bg-white p-3 rounded border flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium">{r.routeName}</p>
                        <p className="text-xs text-gray-500">Route {idx + 1}</p>
                      </div>
                      <span className="text-xs text-blue-600">View</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium">Shuttle Routes Schedule</h3>
                <div className="mt-2 space-y-2">
                  <div className="bg-white p-3 rounded border">
                    <div className="flex justify-between text-sm">
                      <span>CPUT CT Campus to Orchard DS</span>
                      <span>8:00 AM</span>
                    </div>
                    <div className="text-xs text-gray-500">Bus 1 • 7 hours and stop</div>
                  </div>
                  <div className="bg-white p-3 rounded border">
                    <div className="flex justify-between text-sm">
                      <span>CPUT CP Campus to Bellville</span>
                      <span>9:30 AM</span>
                    </div>
                    <div className="text-xs text-gray-500">Bus 2 • 6 hours and stop</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <MapWidget shuttles={shuttleMarkers} heightClass="h-72 lg:h-80" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileContent() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const onPhotoSelected = (e: any) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((p) => (p ? ({ ...(p as UserProfile), avatarUrl: String(reader.result) } as UserProfile) : p));
    };
    reader.readAsDataURL(file);
  };
  const dateLabel = formatJohannesburgDate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const raw = localStorage.getItem("auth");
        const parsed = raw ? JSON.parse(raw) : null;
        const token: string | undefined = parsed?.token;
        const res = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          localStorage.removeItem("auth");
          navigate("/login");
          return;
        }
        if (!res.ok) throw new Error("Failed to load profile");
        const data = await res.json();
        setProfile(data.user as UserProfile);
      } catch (e: any) {
        toast({ title: "Error", description: e.message, variant: "destructive" as any });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [toast]);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const raw = localStorage.getItem("auth");
      const parsed = raw ? JSON.parse(raw) : null;
      const token: string | undefined = parsed?.token;
      const body: UpdateProfileRequest = {
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        avatarUrl: profile.avatarUrl,
      };
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        localStorage.removeItem("auth");
        navigate("/login");
        return;
      }
      if (!res.ok) throw new Error("Failed to save profile");
      const data = await res.json();
      setProfile(data.user as UserProfile);
      setIsEditing(false);
      // sync localStorage auth user
      if (parsed) {
        const updated = { ...parsed, user: { ...parsed.user, ...data.user } };
        localStorage.setItem("auth", JSON.stringify(updated));
      }
      toast({ title: "Saved", description: "Profile updated" });
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" as any });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-40 bg-gray-200 rounded" />
        <div className="h-48 w-full bg-gray-100 rounded" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Welcome, {profile.name || "User"}</h1>
          <p className="text-sm text-gray-600">{dateLabel}</p>
        </div>

      </div>

      <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex items-center md:items-start md:flex-row flex-col gap-3 md:space-x-4">
            <div className="flex flex-col items-center">
              <Avatar className="h-20 w-20">
                <AvatarImage src={profile.avatarUrl || "/placeholder.svg"} alt={profile.name} />
                <AvatarFallback>{(profile.name || "U").slice(0,2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhotoSelected} />
              <div className="mt-2 flex gap-2">
                <Button variant="outline" size="sm" disabled={!isEditing} onClick={() => fileRef.current?.click()}>Change Photo</Button>
                <Button variant="ghost" size="sm" disabled={!isEditing || !profile.avatarUrl} onClick={() => setProfile({ ...(profile as UserProfile), avatarUrl: "" })}>Remove</Button>
              </div>
            </div>
            <div className="space-y-3 w-full">
              <div>
                <Label className="text-sm font-medium text-gray-700">Full Name</Label>
                <Input
                  value={profile.name}
                  disabled={!isEditing}
                  onChange={(e) => setProfile({ ...(profile as UserProfile), name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Phone</Label>
                <Input
                  value={profile.phone || ""}
                  disabled={!isEditing}
                  onChange={(e) => setProfile({ ...(profile as UserProfile), phone: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Email</Label>
                <Input value={profile.email} disabled className="mt-1" />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Address</Label>
                <Input
                  value={profile.address || ""}
                  disabled={!isEditing}
                  onChange={(e) => setProfile({ ...(profile as UserProfile), address: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
          <Button className="bg-primary hover:bg-primary/90" onClick={() => setIsEditing((v) => !v)}>
            <Edit className="h-4 w-4 mr-2" />
            {isEditing ? "Cancel" : "Edit"}
          </Button>
        </div>

        <Button disabled={!isEditing || saving} onClick={handleSave} className="mt-6 bg-primary hover:bg-primary/90">
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}

function RoutesContent() {
  const dateLabel = formatJohannesburgDate();
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Welcome, {getDisplayName()}</h1>
          <p className="text-sm text-gray-600">{dateLabel}</p>
        </div>

      </div>

      <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium">Routes List</h2>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm">View Routes</Button>
                <Button variant="outline" size="sm">Map</Button>
              </div>
            </div>
            
            <div className="space-y-3">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">ORCHARD DS</p>
                        <p className="text-sm text-gray-600">CPUT CT Campus at Orchard DS</p>
                        <p className="text-xs text-blue-600">WR1-01</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">Elite House</p>
                        <p className="text-sm text-gray-600">Elite House in Tygerberg</p>
                        <p className="text-xs text-blue-600">WR1-05</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-red-100 text-red-800">Delayed</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">Wellington</p>
                        <p className="text-sm text-gray-600">CPUT Wellington to CPUT Bellville</p>
                        <p className="text-xs text-blue-600">WR3-02</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Scheduled</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="bg-gray-200 rounded-lg h-64 flex items-center justify-center">
            <div className="text-center">
              <Map className="h-16 w-16 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Routes Map View</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileSidebarCloseButton() {
  const { isMobile, setOpenMobile } = useSidebar();
  if (!isMobile) return null;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="md:hidden"
      onClick={() => setOpenMobile(false)}
      aria-label="Close sidebar"
    >
      <X className="h-5 w-5" />
      <span className="sr-only">Close sidebar</span>
    </Button>
  );
}

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState("dashboard");
  const [hasUnread, setHasUnread] = useState(false);

  const menuItems = [
    {
      id: "dashboard",
      title: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
    },
    {
      id: "profile",
      title: "Profile",
      icon: User,
      path: "/dashboard/profile",
    },
    {
      id: "map",
      title: "Map",
      icon: Map,
      path: "/dashboard/map",
    },
    {
      id: "schedule",
      title: "Schedule",
      icon: Calendar,
      path: "/dashboard/schedule",
    },
    {
      id: "routes",
      title: "Routes",
      icon: Route,
      path: "/dashboard/routes",
    },
  ];

  const handleLogout = async () => {
    try {
      const raw = localStorage.getItem("auth");
      const parsed = raw ? JSON.parse(raw) : null;
      const token = parsed?.token as string | undefined;
      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
    } finally {
      localStorage.removeItem("auth");
      navigate("/login");
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case "profile":
        return <ProfileContent />;
      case "routes":
        return <Routes />;
      case "schedule":
        return <Schedule />;
      case "notifications":
        return <Notifications />;
      case "map":
        return <LiveMap />;
      default:
        return <DashboardContent />;
    }
  };

  useEffect(() => {
    const raw = localStorage.getItem("auth");
    if (!raw) {
      navigate("/login");
      return;
    }
    const parsed = JSON.parse(raw);
    const token: string | undefined = parsed?.token;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401) {
          localStorage.removeItem("auth");
          navigate("/login");
          return;
        }
      } catch {}
      const params = new URLSearchParams(location.search);
      const view = params.get("view");
      const valid = ["dashboard","profile","map","schedule","routes","notifications"];
      if (view && valid.includes(view)) {
        setCurrentView(view);
      }
    })();
  }, [navigate, location.search]);

  useEffect(() => {
    let active = true;
    const computeUnread = async () => {
      try {
        const raw = localStorage.getItem("notifications");
        if (raw) {
          const list = JSON.parse(raw) as Array<{ isRead?: boolean; status?: string }>;
          if (!active) return;
          setHasUnread(
            Array.isArray(list) &&
              list.some((n) => {
                if (typeof n.isRead === "boolean") return !n.isRead;
                if (typeof n.status === "string") return n.status !== "read";
                return true;
              })
          );
          return;
        }
        const res = await fetch("/api/notifications");
        if (!active) return;
        if (!res.ok) {
          setHasUnread(false);
          return;
        }
        const list = await res.json();
        if (!active) return;
        setHasUnread(
          Array.isArray(list) &&
            list.some((n: any) => {
              if (typeof n.isRead === "boolean") return !n.isRead;
              if (typeof n.status === "string") return n.status !== "read";
              return true;
            })
        );
      } catch {
        if (active) setHasUnread(false);
      }
    };
    void computeUnread();
    const handler = () => {
      void computeUnread();
    };
    window.addEventListener("notifications:updated", handler as any);
    window.addEventListener("storage", handler);
    const interval = setInterval(() => {
      void computeUnread();
    }, 10000);
    return () => {
      active = false;
      window.removeEventListener("notifications:updated", handler as any);
      window.removeEventListener("storage", handler);
      clearInterval(interval);
    };
  }, []);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <Sidebar className="border-r">
          <SidebarHeader className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2Fb9013c519cbb4f3fa582a002275f9875%2F45f7a91bf6044460a86fb8929c7dbb88?format=webp&width=800"
                  alt="Cape Peninsula University of Technology"
                  className="h-8 w-auto"
                />
              </div>
              <MobileSidebarCloseButton />
            </div>
          </SidebarHeader>
          
          <SidebarContent>
            <SidebarMenu className="px-2">
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => { setCurrentView(item.id); navigate(`/dashboard?view=${item.id}`); }}
                    isActive={currentView === item.id}
                    className="w-full justify-start"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={handleLogout}
                  className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <SidebarInset className="flex-1">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <div className="ml-auto">
              <div className="relative">
                <Bell
                  className="h-6 w-6 text-gray-400 cursor-pointer hover:text-gray-600"
                  onClick={() => { setCurrentView("notifications"); navigate("/dashboard?view=notifications"); }}
                />
                {hasUnread && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
                )}
              </div>
            </div>
          </div>
          <div className="flex-1 p-6">
            {renderContent()}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
