// Qyzylorda Digital Twin - Map View Component
// Interactive Leaflet map with layer controls

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { KYZYLORDA_CENTER, DISTRICTS, TRANSPORT_INFRASTRUCTURE, PUBLIC_TRANSPORT_ROUTES, WATER_INFRASTRUCTURE, WATER_ZONES, ENERGY_INFRASTRUCTURE, ENERGY_ZONES, FACILITIES, DEVELOPMENT_ZONES, LAYER_METADATA } from '../data/kyzylorda-data';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

function formatNum(num: number): string {
  return num.toLocaleString('en-US');
}

export function MapView({ activeLayers, selectedFeature, onFeatureClick, onMapClick }: {
  activeLayers: Set<string>;
  selectedFeature: any;
  onFeatureClick: (feature: any) => void;
  onMapClick: () => void;
}) {
  const mapRef = useRef<L.Map | null>(null);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapInstance) {
      setMapInstance(mapRef.current);
    }
  }, []);

  useEffect(() => {
    if (mapInstance) {
      mapInstance.on('click', onMapClick);
    }
  }, []);

  const renderMarkers = () => {
    const nodes: React.ReactNode[] = [];

    // Districts
    if (activeLayers.has('districts')) {
      DISTRICTS.forEach(district => {
        const marker = (
          <Marker key={district.id} position={[district.center.lat, district.center.lng]}>
            <Popup>
              <div>
                <h4 className="font-medium">{district.name}</h4>
                <p className="text-xs text-slate-600">District</p>
                <p className="text-xs text-slate-500">Pop: {formatNum(district.population)}</p>
              </div>
            </Popup>
          </Marker>
        );
        nodes.push(marker);
      });
    }

    // Transport roads
    if (activeLayers.has('transport')) {
      TRANSPORT_INFRASTRUCTURE.forEach(feature => {
        const marker = (
          <Marker key={feature.id} position={[feature.coordinates.lat, feature.coordinates.lng]}>
            <Popup>
              <div>
                <h4 className="font-medium">{feature.name}</h4>
                <p className="text-xs text-slate-600">{feature.category}</p>
                <p className="text-xs text-slate-500">Traffic: {formatNum(Number(feature.properties.dailyTraffic || 0))}/day</p>
              </div>
            </Popup>
          </Marker>
        );
        nodes.push(marker);
      });
    }

    // Water infrastructure
    if (activeLayers.has('water')) {
      WATER_INFRASTRUCTURE.forEach(feature => {
        const marker = (
          <Marker key={feature.id} position={[feature.coordinates.lat, feature.coordinates.lng]}>
            <Popup>
              <div>
                <h4 className="font-medium">{feature.name}</h4>
                <p className="text-xs text-slate-600">{feature.category}</p>
                <p className="text-xs text-slate-500">{formatNum(feature.properties.currentProductionM3Day as number)} m³/day</p>
              </div>
            </Popup>
          </Marker>
        );
        nodes.push(marker);
      });
    }

    // Energy infrastructure
    if (activeLayers.has('energy')) {
      ENERGY_INFRASTRUCTURE.forEach(feature => {
        const marker = (
          <Marker key={feature.id} position={[feature.coordinates.lat, feature.coordinates.lng]}>
            <Popup>
              <div>
                <h4 className="font-medium">{feature.name}</h4>
                <p className="text-xs text-slate-600">{feature.category}</p>
                <p className="text-xs text-slate-500">{formatNum(feature.properties.electricalCapacityMW as number)} MW</p>
              </div>
            </Popup>
          </Marker>
        );
        nodes.push(marker);
      });
    }

    // Facilities
    if (activeLayers.has('facilities')) {
      FACILITIES.forEach(feature => {
        const marker = (
          <Marker key={feature.id} position={[feature.coordinates.lat, feature.coordinates.lng]}>
            <Popup>
              <div>
                <h4 className="font-medium">{feature.name}</h4>
                <p className="text-xs text-slate-600">{feature.category}</p>
              </div>
            </Popup>
          </Marker>
        );
        nodes.push(marker);
      });
    }

    // Development zones
    if (activeLayers.has('development')) {
      DEVELOPMENT_ZONES.forEach(feature => {
        const marker = (
          <Marker key={feature.id} position={[feature.coordinates.lat, feature.coordinates.lng]}>
            <Popup>
              <div>
                <h4 className="font-medium">{feature.name}</h4>
                <p className="text-xs text-slate-600">Zone</p>
              </div>
            </Popup>
          </Marker>
        );
        nodes.push(marker);
      });
    }

    // Selected feature
    if (selectedFeature && selectedFeature.coordinates) {
      nodes.push(
        <Marker
          key="selected"
          position={[selectedFeature.coordinates.lat, selectedFeature.coordinates.lng]}
          icon={L.divIcon({
            className: 'selected-marker',
            html: `<div style="width:24px;height:24px;border-radius:50%;background:#60a5fa;border:3px solid #1e293b;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:white;">${selectedFeature.name.substring(0,2)}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          })}
        />
      );
    }

    return nodes;
  };

  return (
    <div className="relative w-full h-full">
      <MapContainer
        ref={mapRef as any}
        center={[KYZYLORDA_CENTER.lat, KYZYLORDA_CENTER.lng]}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full rounded-lg"
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap contributors'
          subdomains={['a', 'b', 'c', 'd']}
        />

        {renderMarkers()}

        {/* Selected feature highlight */}
        {selectedFeature && selectedFeature.coordinates && (
          <Marker
            position={[selectedFeature.coordinates.lat, selectedFeature.coordinates.lng]}
            icon={L.divIcon({
              className: 'selected-marker',
              html: `<div style="width:24px;height:24px;border-radius:50%;background:#60a5fa;border:3px solid #1e293b;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:white;">${selectedFeature.name.substring(0,2)}</div>`,
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            })}
          />
        )}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-lg p-3 max-w-xs">
        <h4 className="font-semibold text-slate-100 mb-2 flex items-center gap-2">
          <span className="w-4 h-4 bg-slate-800 rounded flex items-center justify-center text-xs">i</span>
          Map Layers
        </h4>
        <div className="space-y-1 text-xs text-slate-300 max-h-40 overflow-y-auto">
          {Object.entries(LAYER_METADATA).map(([key, meta]) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeLayers.has(key)}
                onChange={() => {}}
                className="w-3 h-3 accent-blue-500 rounded border-slate-600 bg-slate-800"
                readOnly
              />
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2 rounded"
                  style={{ backgroundColor: meta.color }}
                ></span>
                {meta.label}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-1 text-[10px] text-slate-500 border-t border-slate-700 pt-2">
          All data is synthetic demonstration data.
        </p>
      </div>

      {/* Scale bar */}
      <div className="absolute bottom-4 right-4 z-10 bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono">
        Scale: ~1:50,000
      </div>
    </div>
  );
}