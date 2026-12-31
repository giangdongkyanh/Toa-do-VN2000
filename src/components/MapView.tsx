import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import L from 'leaflet';

export type MapLayerType = 'default' | 'satellite';
export type PointSource = 'map' | 'gps' | 'input';

export interface SelectedPoint {
  lat: number;
  lng: number;
  source: PointSource;
  accuracy?: number;
}

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface CameraTarget {
  lat: number;
  lng: number;
  zoom: number;
  id: number;
}

export interface MapViewHandle {
  zoomIn: () => void;
  zoomOut: () => void;
}

interface MapViewProps {
  layer: MapLayerType;
  selectedPoint: SelectedPoint | null;
  userLocation: UserLocation | null;
  cameraTarget: CameraTarget | null;
  onMapClick: (lat: number, lng: number) => void;
}

const DEFAULT_CENTER: [number, number] = [21.028511, 105.854165];
const DEFAULT_ZOOM = 14;

function createPickedPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'vn-pin-icon',
    html: `
      <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 3px 6px rgba(15,23,42,0.35));">
        <path d="M16 1.5C8.544 1.5 2.5 7.544 2.5 15C2.5 24.75 16 38 16 38C16 38 29.5 24.75 29.5 15C29.5 7.544 23.456 1.5 16 1.5Z" fill="#047857" stroke="#FFFFFF" stroke-width="2.5"/>
        <circle cx="16" cy="15" r="5" fill="#FFFFFF"/>
      </svg>
    `,
    iconSize: [32, 40],
    iconAnchor: [16, 39],
  });
}

function createTargetReticleIcon(): L.DivIcon {
  return L.divIcon({
    className: 'vn-pin-icon',
    html: `
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 6px rgba(15,23,42,0.45));">
        <circle cx="19" cy="19" r="12" stroke="#FFFFFF" stroke-width="4.5"/>
        <circle cx="19" cy="19" r="12" stroke="#DC2626" stroke-width="2.5"/>
        <line x1="19" y1="2" x2="19" y2="11" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
        <line x1="19" y1="2" x2="19" y2="11" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>
        <line x1="19" y1="27" x2="19" y2="36" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
        <line x1="19" y1="27" x2="19" y2="36" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>
        <line x1="2" y1="19" x2="11" y2="19" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
        <line x1="2" y1="19" x2="11" y2="19" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>
        <line x1="27" y1="19" x2="36" y2="19" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
        <line x1="27" y1="19" x2="36" y2="19" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>
        <circle cx="19" cy="19" r="3" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5"/>
      </svg>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: 'vn-pin-icon',
    html: `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 5px rgba(15,23,42,0.35));">
        <circle cx="12" cy="12" r="9.5" fill="#2563EB" stroke="#FFFFFF" stroke-width="3.5"/>
      </svg>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export const MapView = forwardRef<MapViewHandle, MapViewProps>(function MapView(
  { layer, selectedPoint, userLocation, cameraTarget, onMapClick },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const defaultLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteLayerRef = useRef<L.LayerGroup | null>(null);
  const selectedMarkerRef = useRef<L.Marker | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const onMapClickRef = useRef(onMapClick);

  onMapClickRef.current = onMapClick;

  useImperativeHandle(ref, () => ({
    zoomIn: () => mapRef.current?.zoomIn(),
    zoomOut: () => mapRef.current?.zoomOut(),
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 5,
      maxZoom: 21,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map);

    const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxNativeZoom: 19,
      maxZoom: 21,
    });

    const esriImagery = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: '© Esri',
        maxNativeZoom: 18,
        maxZoom: 21,
      }
    );

    const esriLabels = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      {
        maxNativeZoom: 18,
        maxZoom: 21,
        opacity: 0.9,
        pane: 'overlayPane',
      }
    );

    const satelliteGroup = L.layerGroup([esriImagery, esriLabels]);

    osm.addTo(map);

    defaultLayerRef.current = osm;
    satelliteLayerRef.current = satelliteGroup;
    mapRef.current = map;

    map.on('click', (event: L.LeafletMouseEvent) => {
      onMapClickRef.current(event.latlng.lat, event.latlng.lng);
    });

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      defaultLayerRef.current = null;
      satelliteLayerRef.current = null;
      selectedMarkerRef.current = null;
      userMarkerRef.current = null;
      accuracyCircleRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const osm = defaultLayerRef.current;
    const sat = satelliteLayerRef.current;
    if (!map || !osm || !sat) return;

    if (layer === 'satellite') {
      if (map.hasLayer(osm)) map.removeLayer(osm);
      if (!map.hasLayer(sat)) sat.addTo(map);
    } else {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      if (!map.hasLayer(osm)) osm.addTo(map);
    }
  }, [layer]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!selectedPoint || selectedPoint.source === 'gps') {
      if (selectedMarkerRef.current) {
        map.removeLayer(selectedMarkerRef.current);
        selectedMarkerRef.current = null;
      }
      return;
    }

    const icon =
      selectedPoint.source === 'input' ? createTargetReticleIcon() : createPickedPinIcon();

    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.setLatLng([selectedPoint.lat, selectedPoint.lng]);
      selectedMarkerRef.current.setIcon(icon);
    } else {
      selectedMarkerRef.current = L.marker([selectedPoint.lat, selectedPoint.lng], {
        icon,
        zIndexOffset: 500,
      }).addTo(map);
    }
  }, [selectedPoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userLocation) {
      if (userMarkerRef.current) {
        map.removeLayer(userMarkerRef.current);
        userMarkerRef.current = null;
      }
      if (accuracyCircleRef.current) {
        map.removeLayer(accuracyCircleRef.current);
        accuracyCircleRef.current = null;
      }
      return;
    }

    const pos: [number, number] = [userLocation.lat, userLocation.lng];

    if (userLocation.accuracy && userLocation.accuracy > 0 && userLocation.accuracy < 2000) {
      if (accuracyCircleRef.current) {
        accuracyCircleRef.current.setLatLng(pos);
        accuracyCircleRef.current.setRadius(userLocation.accuracy);
      } else {
        accuracyCircleRef.current = L.circle(pos, {
          radius: userLocation.accuracy,
          color: '#2563EB',
          weight: 1,
          opacity: 0.35,
          fillColor: '#3B82F6',
          fillOpacity: 0.12,
          interactive: false,
        }).addTo(map);
      }
    } else if (accuracyCircleRef.current) {
      map.removeLayer(accuracyCircleRef.current);
      accuracyCircleRef.current = null;
    }

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(pos);
    } else {
      userMarkerRef.current = L.marker(pos, {
        icon: createUserLocationIcon(),
        zIndexOffset: 300,
        interactive: false,
      }).addTo(map);
    }
  }, [userLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !cameraTarget) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      map.setView([cameraTarget.lat, cameraTarget.lng], cameraTarget.zoom, { animate: false });
    } else {
      map.flyTo([cameraTarget.lat, cameraTarget.lng], cameraTarget.zoom, {
        duration: 0.5,
      });
    }
  }, [cameraTarget]);

  return <div ref={containerRef} className="h-full w-full" aria-label="Bản đồ tương tác" />;
});
