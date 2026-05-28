"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet default icon issue in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom minimal icon based on the old UI
const customIcon = new L.DivIcon({
  className: "custom-leaflet-icon",
  html: `<div style="width: 16px; height: 16px; background-color: #0A0A0A; border: 2px solid white; border-radius: 50%; box-shadow: 0 4px 6px rgba(0,0,0,0.3);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

interface Lead {
  id: string;
  name: string;
  country: string;
  coords: [number, number]; // [lat, lng]
  type: string;
}

interface ScoutMapProps {
  leads: Lead[];
  isScanning: boolean;
  selectedLeadId?: string | null;
}

function MapUpdater({ leads, selectedLeadId }: { leads: Lead[], selectedLeadId?: string | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedLeadId) {
      const selected = leads.find(l => l.id === selectedLeadId);
      if (selected) {
        map.flyTo(selected.coords, 6, { duration: 1.5 });
      }
    } else if (leads.length > 0) {
      const bounds = L.latLngBounds(leads.map(lead => lead.coords));
      map.flyToBounds(bounds, { padding: [80, 80], maxZoom: 6, duration: 1.5 });
    } else {
      map.flyTo([20, 0], 2, { duration: 1.5 }); // Reset to world view
    }
  }, [leads, selectedLeadId, map]);

  return null;
}

export default function ScoutMap({ leads, isScanning, selectedLeadId }: ScoutMapProps) {
  return (
    <div className="relative w-full h-full z-0">
      <MapContainer 
        center={[20, 0]} 
        zoom={2} 
        style={{ width: "100%", height: "100%", filter: "grayscale(100%) contrast(1.1)" }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater leads={leads} selectedLeadId={selectedLeadId} />
        {leads.map((lead) => (
          <Marker key={lead.id} position={lead.coords} icon={customIcon}>
            <Popup closeButton={false}>
              <div className="text-xs">
                <p className="font-bold mb-1">{lead.name}</p>
                <p className="text-[#71717A]">{lead.type} • {lead.country}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Scanning Overlay Effect */}
      {isScanning && (
        <div className="absolute inset-0 pointer-events-none z-1000 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,10,10,0.1)_100%)] flex items-center justify-center">
          <div className="w-32 h-32 border border-[#0A0A0A] rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-20 absolute" />
          <div className="w-64 h-64 border border-[#0A0A0A] rounded-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] opacity-10 absolute" />
        </div>
      )}
      
      {/* Global CSS for the minimal popup */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-popup-content-wrapper {
          border-radius: 0 !important;
          border: 1px solid #0A0A0A !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .leaflet-popup-content {
          margin: 12px !important;
        }
        .leaflet-popup-tip {
          background: #fff;
          border: 1px solid #0A0A0A;
          box-shadow: none;
        }
        .custom-leaflet-icon {
          background: transparent;
          border: none;
        }
      `}} />
    </div>
  );
}
