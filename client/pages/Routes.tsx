import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ChevronRight, Search, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getJSON } from "@/lib/api";
import { getDisplayName } from "@/lib/auth";
import { formatJohannesburgDate, isFavorite, toggleFavorite } from "@/lib/utils";

interface RouteApi {
  id: string;
  routeName: string;
  origin: string;
  destination: string;
}

export const routesData: RouteApi[] = [
  {
    routeNumber: "Route 1",
    routeName: "Orchard D6"
  },
  {
    routeNumber: "Route 2",
    routeName: "Toplin"
  },
  {
    routeNumber: "Route 3",
    routeName: "Elite House"
  },
  {
    routeNumber: "Route 4",
    routeName: "Wellington"
  },
  {
    routeNumber: "Route 5",
    routeName: "Student Junction"
  },
  {
    routeNumber: "Route 6",
    routeName: "granger bay"
  },
  {
    routeNumber: "Route 7",
    routeName: "mowbray"
  },
  {
    routeNumber: "Route 8",
    routeName: "harfield"
  },
  {
    routeNumber: "Route 9",
    routeName: "sheriff house"
  },
  {
    routeNumber: "Route 10",
    routeName: "theresa court"
  }
];

export default function Routes() {
  const [searchQuery, setSearchQuery] = useState("");
  const [routes, setRoutes] = useState<RouteApi[]>(routesData);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const dateLabel = formatJohannesburgDate();

  useEffect(() => {
    (async () => {
      try {
        const data = await getJSON<RouteApi[]>("/api/routes");
        setRoutes(data);
      } catch {}
    })();
  }, []);

  useEffect(() => {
    const updateFavorites = () => {
      const favSet = new Set<string>();
      routes.forEach(route => {
        if (isFavorite(route.id || route.routeName)) {
          favSet.add(route.id || route.routeName);
        }
      });
      setFavorites(favSet);
    };
    updateFavorites();
    const interval = setInterval(updateFavorites, 500);
    return () => clearInterval(interval);
  }, [routes]);

  const filteredRoutes = useMemo(() => routes.filter(route =>
    route.routeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.destination.toLowerCase().includes(searchQuery.toLowerCase())
  ), [routes, searchQuery]);

  const handleRouteClick = (route: RouteApi) => {
    navigate(`/dashboard?view=schedule&route=${encodeURIComponent(route.routeName)}`);
  };

  const handleToggleFavorite = (e: React.MouseEvent, route: RouteApi) => {
    e.stopPropagation();
    const routeId = route.id || route.routeName;
    toggleFavorite({
      id: routeId,
      name: route.routeName,
      type: "route",
      data: route
    });
    setFavorites(prev => {
      const newSet = new Set(prev);
      if (newSet.has(routeId)) {
        newSet.delete(routeId);
      } else {
        newSet.add(routeId);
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
              <Button className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap" onClick={() => navigate("/dashboard?view=schedule")}>View Schedule</Button>
              <Button className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap" onClick={() => navigate("/dashboard?view=map")}>Map</Button>
              <div className="relative max-w-md flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-300 h-12"
                />
              </div>
            </div>
          </div>

          {/* Routes List Title */}
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Route List</h2>

          {/* Routes Table */}
          <div className="border border-black rounded-lg overflow-hidden flex flex-col max-h-96">
            {/* Table Header */}
            <div className="bg-white border-b border-black">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4">
                <div className="font-bold text-base">Route Number</div>
                <div className="font-bold text-base">Route Name</div>
                <div className="font-bold text-base text-center">Favorite</div>
              </div>
            </div>

            {/* Table Body (scrollable) */}
            <div className="bg-white overflow-auto">
              {filteredRoutes.map((route, index) => {
                const routeId = route.id || route.routeName;
                const isFav = favorites.has(routeId);
                return (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 border-b border-black last:border-b-0 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleRouteClick(route)}
                  >
                    <div className="text-sm text-gray-900 flex items-center">
                      Route {index + 1}
                    </div>
                    <div className="text-sm text-gray-900 flex items-center">
                      <span>{route.routeName}</span>
                    </div>
                    <div className="flex items-center justify-center">
                      <button
                        onClick={(e) => handleToggleFavorite(e, route)}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        <Star
                          className={`h-5 w-5 ${isFav ? "fill-yellow-400 text-yellow-400" : "text-gray-400"}`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {filteredRoutes.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No routes found matching your search criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
