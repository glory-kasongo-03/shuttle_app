import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Star, Heart } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { getJSON } from "@/lib/api";
import { getDisplayName } from "@/lib/auth";
import { formatJohannesburgDate, isFavorite, toggleFavorite, getFavorites } from "@/lib/utils";

interface ScheduleEntry {
  route: string;
  shuttleTime: string;
  busNumber: string;
  frequency: string;
}

const scheduleData: ScheduleEntry[] = [
  {
    route: "Orchard D6 ↔ CPUT CT Campus",
    shuttleTime: "8:00 AM",
    busNumber: "Bus 1",
    frequency: "5 times per day"
  },
  {
    route: "CPUT CT Campus ↔ Orchard D6",
    shuttleTime: "9:30 AM",
    busNumber: "Bus 2",
    frequency: "7 times per day"
  },
  {
    route: "CPUT CT Campus ↔ Bellville",
    shuttleTime: "11:00 AM",
    busNumber: "Bus 3",
    frequency: "9 times per day"
  },
  {
    route: "Bellville ↔ CPUT CT Campus",
    shuttleTime: "1:00 PM",
    busNumber: "Bus 4",
    frequency: "6 times per day"
  },
  {
    route: "CPUT CT Campus ↔ Mowbray",
    shuttleTime: "2:30 PM",
    busNumber: "Bus 5",
    frequency: "8 times per day"
  }
];

const locationFilters = [
  "Toplin",
  "Elite House", 
  "Orchard D6",
  "Wellington",
  "Student Junction",
  "Sheriff House"
];

export default function Schedule() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favoriteRoutes, setFavoriteRoutes] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const location = useLocation();
  const dateLabel = formatJohannesburgDate();

  const [displayData, setDisplayData] = useState<ScheduleEntry[]>([]);

  // Fetch schedules based on route query or random 12 entries when none
  useEffect(() => {
    (async () => {
      try {
        const routes = await getJSON<{ id: string; routeName: string }[]>("/api/routes");
        const params = new URLSearchParams(location.search);
        const q = params.get("route");
        if (q) {
          const match = routes.find(r => r.routeName.toLowerCase().includes(q.toLowerCase()) || r.origin.toLowerCase().includes(q.toLowerCase()) || r.destination.toLowerCase().includes(q.toLowerCase()));
          if (match) {
            const list = await getJSON<{ departureTime: string; busNumber: string; frequency: string }[]>(`/api/routes/${match.id}/schedules`);
            setDisplayData(list.map(s => ({ route: `${match.origin} ↔ ${match.destination}`, shuttleTime: s.departureTime, busNumber: s.busNumber, frequency: s.frequency })));
            return;
          }
        }
        const aggregated = await getJSON<{ origin: string; destination: string; departureTime: string; busNumber: string; frequency: string }[]>("/api/routes/schedules");
        const acc: ScheduleEntry[] = aggregated.map(s => ({ route: `${s.origin} ↔ ${s.destination}`, shuttleTime: s.departureTime, busNumber: s.busNumber, frequency: s.frequency }));
        for (let i = acc.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [acc[i], acc[j]] = [acc[j], acc[i]];
        }
        setDisplayData(acc.slice(0, 12));
      } catch {}
    })();
  }, [location.search, searchQuery]);

  // Sync 'route' query param into search only if present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const route = params.get("route");
    if (route) setSearchQuery(route);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  // Helper function to create stable schedule ID
  const getScheduleId = (entry: ScheduleEntry) => {
    return `schedule_${entry.route}_${entry.shuttleTime}_${entry.busNumber}`.replace(/\s+/g, "_");
  };

  // Update favorites state for schedules and routes
  useEffect(() => {
    const updateFavorites = () => {
      // Update schedule favorites
      const favSet = new Set<string>();
      displayData.forEach((entry) => {
        const scheduleId = getScheduleId(entry);
        if (isFavorite(scheduleId)) {
          favSet.add(scheduleId);
        }
      });
      setFavorites(favSet);

      // Update favorite routes (from Routes screen)
      const allFavorites = getFavorites();
      const favRouteSet = new Set<string>();
      allFavorites.forEach(fav => {
        if (fav.type === "route") {
          favRouteSet.add(fav.name.toLowerCase());
        }
      });
      setFavoriteRoutes(favRouteSet);
    };
    updateFavorites();

    // Poll for changes in favorites
    const interval = setInterval(updateFavorites, 300);

    // Listen for storage changes from other tabs
    const handleStorageChange = () => {
      updateFavorites();
    };
    window.addEventListener("storage", handleStorageChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [displayData]);

  const handleToggleFavorite = (e: React.MouseEvent, entry: ScheduleEntry) => {
    e.stopPropagation();
    const scheduleId = getScheduleId(entry);
    toggleFavorite({
      id: scheduleId,
      name: `${entry.route} - ${entry.shuttleTime}`,
      type: "schedule",
      data: entry
    });
    setFavorites(prev => {
      const newSet = new Set(prev);
      if (newSet.has(scheduleId)) {
        newSet.delete(scheduleId);
      } else {
        newSet.add(scheduleId);
      }
      return newSet;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Welcome, {getDisplayName()}</h1>
          <p className="text-sm text-gray-600">{dateLabel}</p>
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-6">
        <div className="bg-white rounded-lg p-6">
          {/* Actions + Search (single line) */}
          <div className="mb-6">
            <div className="flex items-center gap-3 flex-nowrap overflow-x-auto">
              <Button className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap" onClick={() => navigate("/dashboard?view=routes") }>
                View Routes
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap" onClick={() => navigate("/dashboard?view=map") }>
                Map
              </Button>
              <div className="relative max-w-md flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  placeholder="Search by bus number or route..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-gray-100 border-0 h-12"
                />
              </div>
            </div>
          </div>

          {/* Location Filters and Favorite Routes Filter */}
          <div className="space-y-3 mb-6">
            <div className="flex flex-wrap gap-2">
              {locationFilters.map((location) => (
                <Button
                  key={location}
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedFilter(selectedFilter === location ? null : location)}
                  className={`rounded-full ${
                    selectedFilter === location
                      ? "bg-gray-200 text-gray-800"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {location}
                </Button>
              ))}
            </div>
            {favoriteRoutes.size > 0 && (
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                  className={`flex items-center gap-2 ${
                    showOnlyFavorites
                      ? "bg-red-500 hover:bg-red-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${showOnlyFavorites ? "fill-white" : ""}`} />
                  Show Favorite Routes ({favoriteRoutes.size})
                </Button>
              </div>
            )}
          </div>

          {/* Schedule Title */}
          <h2 className="text-xl font-bold text-gray-900 mb-6">Shuttle Route Schedule</h2>

          {/* Schedule Table */}
          <div className="border border-black rounded-lg overflow-hidden flex flex-col max-h-96">
            {/* Table Header (hidden on small screens) */}
            <div className="bg-white border-b border-black hidden sm:block">
              <div className="grid grid-cols-5 gap-4 p-4">
                <div className="font-bold text-sm">Route</div>
                <div className="font-bold text-sm">Shuttle Time</div>
                <div className="font-bold text-sm">Bus Number</div>
                <div className="font-bold text-sm">Frequency</div>
                <div className="font-bold text-sm text-center">Favorite</div>
              </div>
            </div>

            {/* Table Body */}
            <div className="bg-white overflow-auto">
              {useMemo(() => {
                const q = searchQuery.toLowerCase();
                const filtered = displayData.filter((e) => {
                  const matchesChip = selectedFilter ? e.route.toLowerCase().includes(selectedFilter.toLowerCase()) : true;
                  const matchesSearch = q ? (e.route.toLowerCase().includes(q) || e.busNumber.toLowerCase().includes(q)) : true;
                  const isFavRoute = favoriteRoutes.has(e.route.split("↔")[0].trim().toLowerCase()) || favoriteRoutes.has(e.route.split("↔")[1].trim().toLowerCase());
                  const matchesFavorite = showOnlyFavorites ? isFavRoute : true;
                  return matchesChip && matchesSearch && matchesFavorite;
                });
                return filtered.map((entry) => {
                  const scheduleId = getScheduleId(entry);
                  const isFav = favorites.has(scheduleId);
                  return (
                    <div key={scheduleId} className="border-b border-black last:border-b-0">
                      {/* Desktop/tablet grid */}
                      <div className="hidden sm:grid grid-cols-5 gap-4 p-4">
                        <div className="text-sm text-gray-900">{entry.route}</div>
                        <div className="text-sm text-gray-900">{entry.shuttleTime}</div>
                        <div className="text-sm text-gray-900">{entry.busNumber}</div>
                        <div className="text-sm text-gray-900">{entry.frequency}</div>
                        <div className="flex items-center justify-center">
                          <button
                            onClick={(e) => handleToggleFavorite(e, entry)}
                            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                          >
                            <Star
                              className={`h-5 w-5 ${isFav ? "fill-yellow-400 text-yellow-400" : "text-gray-400"}`}
                            />
                          </button>
                        </div>
                      </div>
                      {/* Mobile stacked card */}
                      <div className="sm:hidden p-4 space-y-2">
                        <div className="text-sm text-gray-900">
                          <span className="font-semibold">Route: </span>{entry.route}
                        </div>
                        <div className="text-sm text-gray-900">
                          <span className="font-semibold">Shuttle Time: </span>{entry.shuttleTime}
                        </div>
                        <div className="text-sm text-gray-900">
                          <span className="font-semibold">Bus: </span>{entry.busNumber}
                        </div>
                        <div className="text-sm text-gray-900">
                          <span className="font-semibold">Frequency: </span>{entry.frequency}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Favorite: </span>
                          <button
                            onClick={(e) => handleToggleFavorite(e, entry)}
                            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                          >
                            <Star
                              className={`h-5 w-5 ${isFav ? "fill-yellow-400 text-yellow-400" : "text-gray-400"}`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                });
              }, [displayData, selectedFilter, searchQuery, showOnlyFavorites, favoriteRoutes])}
            </div>
          </div>

          {displayData.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No schedules available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
