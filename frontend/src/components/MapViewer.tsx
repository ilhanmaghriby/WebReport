import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Hapus _getIconUrl bawaan Icon.Default agar Leaflet tidak menambahkan imagePath CSS di depan URL hasil bundle Vite
delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const defaultMarkerIcon = L.icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

interface PrasaranaItem {
  prasarana: string;
  kodeBarang?: string;
  lokasi?: string;
  latitude?: number | string;
  longitude?: number | string;
}

interface NormalizedLocation {
  prasarana: string;
  lokasi?: string;
  latitude: number;
  longitude: number;
}

interface MapViewerProps {
  prasaranaItems: PrasaranaItem[];
}

function MapController({ locations }: { locations: NormalizedLocation[] }) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      if (locations.length > 1) {
        const bounds = L.latLngBounds(
          locations.map((loc) => [loc.latitude, loc.longitude] as [number, number])
        );
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
      } else if (locations.length === 1) {
        map.setView([locations[0].latitude, locations[0].longitude], 14);
      }
    }, 50);

    return () => window.clearTimeout(timer);
  }, [map, locations]);

  return null;
}

export default function MapViewer({ prasaranaItems }: MapViewerProps) {
  const validLocations: NormalizedLocation[] = prasaranaItems
    .map((it): NormalizedLocation | null => {
      const lat =
        it.latitude !== undefined && it.latitude !== null && it.latitude !== ""
          ? Number(it.latitude)
          : NaN;
      const lng =
        it.longitude !== undefined && it.longitude !== null && it.longitude !== ""
          ? Number(it.longitude)
          : NaN;

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      if (lat === 0 && lng === 0) return null;

      return {
        prasarana: it.prasarana,
        lokasi: it.lokasi,
        latitude: lat,
        longitude: lng,
      };
    })
    .filter((item): item is NormalizedLocation => item !== null);

  const center: [number, number] = validLocations.length
    ? [validLocations[0].latitude, validLocations[0].longitude]
    : [5.121, 96.224];

  return (
    <MapContainer
      center={center}
      zoom={14}
      style={{ height: "400px", width: "100%" }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapController locations={validLocations} />
      {validLocations.map((item, idx) => (
        <Marker
          key={`${item.latitude}-${item.longitude}-${idx}`}
          position={[item.latitude, item.longitude]}
          icon={defaultMarkerIcon}
        >
          <Popup>
            <strong>{item.prasarana || "Lokasi Kerusakan"}</strong>
            {item.lokasi && (
              <>
                <br />
                <span>{item.lokasi}</span>
              </>
            )}
            <br />
            {item.latitude}, {item.longitude}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
