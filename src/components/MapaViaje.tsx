// ========================================
// 🐉 COMPONENTE MAPA VIAJE - LEAFLET
// ========================================

'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Location {
  address: string;
  lat: number;
  lng: number;
}

interface MapaViajeProps {
  origin: Location;
  destination: Location;
  driverLocation?: { lat: number; lng: number } | null;
}

// Iconos personalizados
const createIcon = (emoji: string, color: string) => {
  return L.divIcon({
    html: `<div style="background: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${emoji}</div>`,
    className: 'custom-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const originIcon = createIcon('📍', '#22c55e');
const destinationIcon = createIcon('🎯', '#ef4444');
const driverIcon = createIcon('🚗', '#3b82f6');

// Componente para ajustar bounds
function FitBounds({ origin, destination }: { origin: Location; destination: Location }) {
  const map = useMap();

  useEffect(() => {
    const bounds = L.latLngBounds(
      [origin.lat, origin.lng],
      [destination.lat, destination.lng]
    );
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [map, origin, destination]);

  return null;
}

export default function MapaViaje({ origin, destination, driverLocation }: MapaViajeProps) {
  const center: [number, number] = [
    (origin.lat + destination.lat) / 2,
    (origin.lng + destination.lng) / 2,
  ];

  const routeLine: [number, number][] = [
    [origin.lat, origin.lng],
    [destination.lat, destination.lng],
  ];

  return (
    <div className="h-64 rounded-xl overflow-hidden ring-2 ring-gray-700">
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <FitBounds origin={origin} destination={destination} />

        {/* Línea de ruta */}
        <Polyline
          positions={routeLine}
          pathOptions={{ color: '#ef4444', weight: 4, dashArray: '10, 10' }}
        />

        {/* Marcador origen */}
        <Marker position={[origin.lat, origin.lng]} icon={originIcon}>
          <Popup>
            <div className="text-sm">
              <strong>📍 Origen</strong>
              <br />
              {origin.address}
            </div>
          </Popup>
        </Marker>

        {/* Marcador destino */}
        <Marker position={[destination.lat, destination.lng]} icon={destinationIcon}>
          <Popup>
            <div className="text-sm">
              <strong>🎯 Destino</strong>
              <br />
              {destination.address}
            </div>
          </Popup>
        </Marker>

        {/* Marcador conductor (si está disponible) */}
        {driverLocation && (
          <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon}>
            <Popup>
              <div className="text-sm">
                <strong>🚗 Tu conductor</strong>
                <br />
                En camino...
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
