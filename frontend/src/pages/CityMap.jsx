import React, { useState, useEffect, useRef } from 'react';

const LOCATIONS = [
  {
    id: '1',
    name: 'City Hall',
    address: '1 Main St, Hyderabad',
    category: 'Government',
    lat: 17.3850,
    lng: 78.4867,
    icon: '🏛️',
    description: 'Main government administrative office for city services.',
  },
  {
    id: '2',
    name: 'Water Board',
    address: '42 River Rd, Hyderabad',
    category: 'Utilities',
    lat: 17.3920,
    lng: 78.4750,
    icon: '💧',
    description: 'Hyderabad Metropolitan Water Supply & Sewerage Board.',
  },
  {
    id: '3',
    name: 'Electricity Dept',
    address: '10 Power Ln, Hyderabad',
    category: 'Utilities',
    lat: 17.3780,
    lng: 78.4950,
    icon: '⚡',
    description: 'TSSPDCL – Telangana State Southern Power Distribution.',
  },
  {
    id: '4',
    name: 'Transport Office',
    address: '5 Transit Ave, Hyderabad',
    category: 'Transport',
    lat: 17.3700,
    lng: 78.4800,
    icon: '🚌',
    description: 'TSRTC regional transport office for passes & permits.',
  },
];

const CATEGORY_COLORS = {
  Government: 'bg-purple-100 text-purple-700',
  Utilities: 'bg-blue-100 text-blue-700',
  Transport: 'bg-green-100 text-green-700',
};

const MARKER_COLORS = {
  Government: '#7c3aed',
  Utilities: '#2563eb',
  Transport: '#16a34a',
};

export default function CityMap() {
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [leafletReady, setLeafletReady] = useState(false);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  // Dynamically load Leaflet CSS + JS (free, no API key)
  useEffect(() => {
    if (document.getElementById('leaflet-css')) {
      setLeafletReady(true);
      return;
    }

    const link = document.createElement('link');
    link.id = 'leaflet-css';
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => setLeafletReady(true);
    document.head.appendChild(script);
  }, []);

  // Initialize map once Leaflet is ready
  useEffect(() => {
    if (!leafletReady || !mapRef.current || mapInstanceRef.current) return;

    const L = window.L;
    const map = L.map(mapRef.current, {
      center: [17.3850, 78.4867],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add markers for all locations
    LOCATIONS.forEach((loc) => {
      const color = MARKER_COLORS[loc.category];

      const svgIcon = L.divIcon({
        className: '',
        html: `
          <div style="
            width:38px;height:38px;
            background:${color};
            border-radius:50% 50% 50% 0;
            transform:rotate(-45deg);
            border:3px solid white;
            box-shadow:0 2px 8px rgba(0,0,0,0.25);
            display:flex;align-items:center;justify-content:center;
          ">
            <span style="transform:rotate(45deg);font-size:16px;">${loc.icon}</span>
          </div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 38],
        popupAnchor: [0, -42],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: svgIcon })
        .addTo(map)
        .bindPopup(`
          <div style="min-width:160px;font-family:system-ui,sans-serif;">
            <p style="font-weight:600;font-size:14px;margin:0 0 4px;">${loc.icon} ${loc.name}</p>
            <p style="font-size:12px;color:#64748b;margin:0 0 6px;">${loc.address}</p>
            <p style="font-size:12px;color:#374151;margin:0;">${loc.description}</p>
          </div>
        `);

      markersRef.current.push({ id: loc.id, marker });
    });

    mapInstanceRef.current = map;
  }, [leafletReady]);

  // Pan to selected location when user clicks a card
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const L = window.L;
    mapInstanceRef.current.flyTo([selectedLocation.lat, selectedLocation.lng], 15, {
      animate: true,
      duration: 1,
    });
    const found = markersRef.current.find((m) => m.id === selectedLocation.id);
    if (found) {
      setTimeout(() => found.marker.openPopup(), 800);
    }
  }, [selectedLocation]);

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 p-8 m-4 rounded-2xl border border-slate-200">
      <div className="mx-auto max-w-6xl flex flex-col gap-6">

        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Interactive City Map</h1>
          <p className="text-slate-500 text-sm">
            Powered by OpenStreetMap — no API key required. Select a location below.
          </p>
        </div>

        {/* Location selector cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              onClick={() => setSelectedLocation(loc)}
              className={`rounded-xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${selectedLocation.id === loc.id
                  ? 'border-indigo-400 bg-indigo-50 shadow-sm'
                  : 'border-slate-200 bg-white'
                }`}
            >
              <span className={`mb-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[loc.category]}`}>
                {loc.category}
              </span>
              <p className="font-semibold text-slate-800 text-sm">{loc.icon} {loc.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{loc.address}</p>
            </button>
          ))}
        </div>

        {/* Info bar */}
        <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
          <span className="text-2xl">{selectedLocation.icon}</span>
          <div>
            <p className="font-semibold text-slate-800 text-sm">{selectedLocation.name}</p>
            <p className="text-xs text-slate-500">{selectedLocation.description}</p>
          </div>
        </div>

        {/* Map container */}
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden" style={{ height: '520px' }}>
          {!leafletReady && (
            <div className="flex h-full items-center justify-center text-slate-400 text-sm gap-2">
              <span className="animate-pulse">🗺️</span> Loading map…
            </div>
          )}
          <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
        </div>

        <p className="text-xs text-slate-400 text-center">
          Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap contributors</a>
        </p>
      </div>
    </div>
  );
}