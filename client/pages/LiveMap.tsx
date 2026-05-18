import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Bus, Navigation } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getDisplayName } from "@/lib/auth";
import { formatJohannesburgDate } from "@/lib/utils";

export interface ShuttleMarker {
  id: string;
  route: string;
  location: string;
  status: "active" | "delayed" | "scheduled";
  position: { x: number; y: number };
  eta: string;
}

export const shuttleMarkers: ShuttleMarker[] = [
  {
    id: "shuttle-101",
    route: "Route 1 - Orchard D6",
    location: "CPUT CT Campus",
    status: "active",
    position: { x: 45, y: 60 },
    eta: "5 min"
  },
  {
    id: "shuttle-102",
    route: "Route 2 - Toplin",
    location: "En route to Toplin",
    status: "active",
    position: { x: 65, y: 40 },
    eta: "12 min"
  },
  {
    id: "shuttle-103",
    route: "Route 3 - Elite House",
    location: "Elite House",
    status: "delayed",
    position: { x: 30, y: 25 },
    eta: "Delayed"
  },
  {
    id: "shuttle-104",
    route: "Route 4 - Wellington",
    location: "Wellington Station",
    status: "scheduled",
    position: { x: 75, y: 80 },
    eta: "20 min"
  },
  {
    id: "shuttle-105",
    route: "Route 5 - Student Junction",
    location: "Student Junction",
    status: "active",
    position: { x: 55, y: 35 },
    eta: "8 min"
  }
];

export const locations = [
  { name: "CPUT CT Campus", position: { x: 45, y: 60 } },
  { name: "Orchard D6", position: { x: 70, y: 70 } },
  { name: "Toplin", position: { x: 65, y: 40 } },
  { name: "Elite House", position: { x: 30, y: 25 } },
  { name: "Wellington", position: { x: 75, y: 80 } },
  { name: "Student Junction", position: { x: 55, y: 35 } }
];

export function MapWidget({ shuttles, onSelect, heightClass = "h-96", centerPoint, zoom = 1, trackedId }: { shuttles: ShuttleMarker[]; onSelect?: (s: ShuttleMarker) => void; heightClass?: string; centerPoint?: { x: number; y: number } | null; zoom?: number; trackedId?: string | null }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500";
      case "delayed": return "bg-red-500";
      case "scheduled": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState<{ tx: number; ty: number; scale: number }>({ tx: 0, ty: 0, scale: 1 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      if (centerPoint) {
        const xpx = (centerPoint.x / 100) * W;
        const ypx = (centerPoint.y / 100) * H;
        const tx = W / 2 - xpx;
        const ty = H / 2 - ypx;
        setTransform({ tx, ty, scale: zoom ?? 1 });
      } else {
        setTransform({ tx: 0, ty: 0, scale: zoom ?? 1 });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [centerPoint, zoom]);

  return (
    <div ref={containerRef} className={`relative bg-gradient-to-br from-green-100 to-blue-100 rounded-lg ${heightClass} border-2 border-gray-200 overflow-hidden`}>
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: `translate(${transform.tx}px, ${transform.ty}px) scale(${transform.scale})`, transformOrigin: "center center" }}
      >
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
      <svg className="absolute inset-0 w-full h-full">
        <path d="M 45% 60% Q 55% 50% 65% 40%" stroke="#3b82f6" strokeWidth="3" fill="none" strokeDasharray="5,5" />
        <path d="M 45% 60% Q 35% 45% 30% 25%" stroke="#10b981" strokeWidth="3" fill="none" strokeDasharray="5,5" />
        <path d="M 45% 60% Q 60% 70% 75% 80%" stroke="#f59e0b" strokeWidth="3" fill="none" strokeDasharray="5,5" />
      </svg>
      {locations.map((location, index) => (
        <div key={index} className="absolute transform -translate-x-1/2 -translate-y-1/2" style={{ left: `${location.position.x}%`, top: `${location.position.y}%` }}>
          <div className="bg-gray-600 text-white text-xs px-2 py-1 rounded shadow-lg">
            <MapPin className="h-3 w-3 inline mr-1" />
            {location.name}
          </div>
        </div>
      ))}
      {shuttles.map((shuttle) => (
        <div key={shuttle.id} className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer" style={{ left: `${shuttle.position.x}%`, top: `${shuttle.position.y}%` }} onClick={() => onSelect?.(shuttle)}>
          <div className={`w-4 h-4 rounded-full ${getStatusColor(shuttle.status)} border-2 border-white shadow-lg animate-pulse`}></div>
          {trackedId === shuttle.id && (
            <span className="absolute -inset-2 rounded-full border-2 border-blue-500 animate-ping" />
          )}
          <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded shadow text-xs whitespace-nowrap">
            <Bus className="h-3 w-3 inline mr-1" />
            {shuttle.eta}
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}

export default function LiveMap() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedShuttle, setSelectedShuttle] = useState<ShuttleMarker | null>(null);
  const [shuttles, setShuttles] = useState<ShuttleMarker[]>(() => shuttleMarkers);
  const [centerPoint, setCenterPoint] = useState<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [tracking, setTracking] = useState<boolean>(false);
  const dateLabel = formatJohannesburgDate();

  const filteredShuttles = shuttles.filter(shuttle =>
    shuttle.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shuttle.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "delayed": return "bg-red-100 text-red-800";
      case "scheduled": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  useEffect(() => {
    if (!tracking) return;
    if (!selectedShuttle) return;
    let angle = 0;
    const id = selectedShuttle.id;
    const timer = setInterval(() => {
      angle += 0.3;
      const dx = Math.cos(angle) * 0.7;
      const dy = Math.sin(angle) * 0.7;
      setShuttles((prev) => prev.map((s) => {
        if (s.id !== id) return s;
        const nx = Math.min(95, Math.max(5, s.position.x + dx));
        const ny = Math.min(95, Math.max(5, s.position.y + dy));
        return { ...s, position: { x: nx, y: ny } };
      }));
    }, 700);
    return () => clearInterval(timer);
  }, [tracking, selectedShuttle]);

  useEffect(() => {
    if (!selectedShuttle || !tracking) return;
    setCenterPoint(selectedShuttle.position);
    setZoom(1.25);
  }, [selectedShuttle, tracking]);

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
          {/* Controls Row */}
          <div className="flex items-center gap-3 flex-nowrap overflow-x-auto mb-6">
            <Button
              className="bg-primary hover:bg-primary/90 text-white whitespace-nowrap"
              onClick={() => {
                if (selectedShuttle) {
                  setCenterPoint(selectedShuttle.position);
                  setZoom(1.25);
                } else {
                  setCenterPoint({ x: 50, y: 50 });
                  setZoom(1);
                }
              }}
            >
              <Navigation className="h-4 w-4 mr-2" />
              Center Map
            </Button>
            <Button
              variant={tracking ? "default" : "outline"}
              className={`${tracking ? "bg-blue-600 text-white hover:bg-blue-700" : ""} whitespace-nowrap`}
              disabled={!selectedShuttle}
              onClick={() => setTracking((v) => !v)}
            >
              <Bus className="h-4 w-4 mr-2" />
              {tracking ? "Stop Tracking" : "Track Shuttle"}
            </Button>
            <div className="relative max-w-md flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Search routes or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-100 border-0 h-12"
              />
            </div>
          </div>

          {/* Live Map Title */}
          <h2 className="text-xl font-bold text-gray-900 mb-6">Shuttle Map</h2>

          {/* Map Container */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Shuttle List (left on desktop) */}
            <div className="space-y-4 lg:order-first">
              <h3 className="text-lg font-semibold text-gray-900">Active Shuttles</h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {filteredShuttles.map((shuttle) => (
                  <div
                    key={shuttle.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedShuttle?.id === shuttle.id
                        ? "border-primary bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => {
                      const next = selectedShuttle?.id === shuttle.id ? null : shuttle;
                      setSelectedShuttle(next);
                      if (tracking && next) setCenterPoint(next.position);
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{shuttle.route}</h4>
                      <Badge className={getStatusBadgeColor(shuttle.status)}>
                        {shuttle.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{shuttle.location}</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <Bus className="h-3 w-3 mr-1" />
                      ETA: {shuttle.eta}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Map (right on desktop) */}
            <div className="lg:col-span-2">
              <MapWidget
                shuttles={filteredShuttles}
                onSelect={(s) => {
                  const next = selectedShuttle?.id === s.id ? null : s;
                  setSelectedShuttle(next);
                  if (tracking && next) setCenterPoint(next.position);
                }}
                centerPoint={centerPoint}
                zoom={zoom}
                trackedId={tracking ? selectedShuttle?.id ?? null : null}
                heightClass="h-72 md:h-96"
              />
            </div>
          </div>

          {/* Selected Shuttle Info */}
          {selectedShuttle && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Selected Shuttle</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-blue-800">Route:</span>
                  <p className="text-blue-700">{selectedShuttle.route}</p>
                </div>
                <div>
                  <span className="font-medium text-blue-800">Current Location:</span>
                  <p className="text-blue-700">{selectedShuttle.location}</p>
                </div>
                <div>
                  <span className="font-medium text-blue-800">Status:</span>
                  <Badge className={getStatusBadgeColor(selectedShuttle.status)}>
                    {selectedShuttle.status}
                  </Badge>
                </div>
                <div>
                  <span className="font-medium text-blue-800">ETA:</span>
                  <p className="text-blue-700">{selectedShuttle.eta}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
