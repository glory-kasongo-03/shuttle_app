import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, Star } from "lucide-react";
import { getFavorites, removeFavorite, FavoriteItem } from "@/lib/utils";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<any | null>(null);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const onPhotoSelected = (e: any) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfile((p: any) => (p ? { ...p, avatarUrl: String(reader.result) } : p));
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const raw = localStorage.getItem("auth");
        const parsed = raw ? JSON.parse(raw) : null;
        const token: string | undefined = parsed?.token;
        const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401) {
          localStorage.removeItem("auth");
          navigate("/login");
          return;
        }
        if (!res.ok) throw new Error("Failed to load profile");
        const data = await res.json();
        setProfile(data.user);
      } catch (e: any) {
        toast({ title: "Error", description: e?.message || String(e), variant: "destructive" as any });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate, toast]);

  useEffect(() => {
    const loadedFavorites = getFavorites();
    setFavorites(loadedFavorites);
  }, []);

  const handleRemoveFavorite = (favoriteId: string) => {
    removeFavorite(favoriteId);
    setFavorites(prev => prev.filter(fav => fav.id !== favoriteId));
  };

  // Reload favorites when page comes into focus or storage changes
  useEffect(() => {
    const loadFavorites = () => {
      const loadedFavorites = getFavorites();
      setFavorites(loadedFavorites);
    };

    window.addEventListener("focus", loadFavorites);
    window.addEventListener("storage", loadFavorites);

    // Poll for changes
    const interval = setInterval(loadFavorites, 500);

    return () => {
      window.removeEventListener("focus", loadFavorites);
      window.removeEventListener("storage", loadFavorites);
      clearInterval(interval);
    };
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const raw = localStorage.getItem("auth");
      const parsed = raw ? JSON.parse(raw) : null;
      const token: string | undefined = parsed?.token;
      const body = {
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
      setProfile(data.user);
      setIsEditing(false);
      if (parsed) {
        const updated = { ...parsed, user: { ...parsed.user, ...data.user } };
        localStorage.setItem("auth", JSON.stringify(updated));
      }
      toast({ title: "Saved", description: "Profile updated" });
    } catch (e: any) {
      toast({ title: "Save failed", description: e?.message || String(e), variant: "destructive" as any });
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
          <h1 className="text-2xl font-semibold text-gray-900">Your Profile</h1>
          <p className="text-sm text-gray-600">Manage your account details</p>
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
                <Button variant="ghost" size="sm" disabled={!isEditing || !profile.avatarUrl} onClick={() => setProfile({ ...profile, avatarUrl: "" })}>Remove</Button>
              </div>
            </div>
            <div className="space-y-3 w-full">
              <div>
                <Label className="text-sm font-medium text-gray-700">Full Name</Label>
                <Input
                  value={profile.name}
                  disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Phone</Label>
                <Input
                  value={profile.phone || ""}
                  disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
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
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
          <Button className="bg-primary hover:bg-primary/90" onClick={() => setIsEditing((v) => !v)}>
            {isEditing ? "Cancel" : "Edit"}
          </Button>
        </div>

        <Button disabled={!isEditing || saving} onClick={handleSave} className="mt-6 bg-primary hover:bg-primary/90">
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {favorites.length > 0 && (
        <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-6">
          <div className="bg-white rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Your Favorite Routes</h2>

            <div className="space-y-4">
              {favorites.filter(fav => fav.type === "route").map((favorite) => (
                <div
                  key={favorite.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <div>
                      <p className="font-medium text-gray-900">{favorite.name}</p>
                      <p className="text-sm text-gray-600">Route</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveFavorite(favorite.id)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                    title="Remove from favorites"
                  >
                    <X className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              ))}
              {favorites.filter(fav => fav.type === "route").length === 0 && (
                <p className="text-center text-gray-500 py-4">No favorite routes yet</p>
              )}
            </div>
          </div>
        </div>
      )}

      {favorites.length === 0 && !isEditing && (
        <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-6">
          <div className="bg-white rounded-lg p-6 text-center">
            <Star className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No favorites yet. Start saving your favorite routes and schedules!</p>
          </div>
        </div>
      )}
    </div>
  );
}
