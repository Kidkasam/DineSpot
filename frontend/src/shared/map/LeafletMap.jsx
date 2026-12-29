import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const MAPBOX_TOKEN = (import.meta.env.VITE_MAPBOX_TOKEN || '').trim();
// CARTO basemaps need a free key (https://carto.com/basemaps/apikey); without it
// tiles carry an "API key required" watermark.
const CARTO_API_KEY = (import.meta.env.VITE_CARTO_API_KEY || '').trim();

export const DEFAULT_CENTER = [
  Number(import.meta.env.VITE_DEFAULT_LAT) || 9.0192,
  Number(import.meta.env.VITE_DEFAULT_LNG) || 38.7525,
];
export const DEFAULT_ZOOM = Number(import.meta.env.VITE_DEFAULT_ZOOM) || 13;

export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> (ODbL 1.0)';

/**
 * Mapbox is the primary basemap; CARTO Voyager is the free fallback used when
 * VITE_MAPBOX_TOKEN is missing or Mapbox tiles keep failing (bad token, quota).
 */
const TILE_PROVIDERS = {
  mapbox: {
    url: `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/512/{z}/{x}/{y}@2x?access_token=${encodeURIComponent(
      MAPBOX_TOKEN
    )}`,
    tileSize: 512,
    zoomOffset: -1,
    maxZoom: 20,
    attribution: `&copy; <a href="https://www.mapbox.com/about/maps/" target="_blank" rel="noreferrer">Mapbox</a> ${OSM_ATTRIBUTION}`,
  },
  carto: {
    url: `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png${
      CARTO_API_KEY ? `?key=${encodeURIComponent(CARTO_API_KEY)}` : ''
    }`,
    subdomains: 'abcd',
    maxZoom: 20,
    attribution: `${OSM_ATTRIBUTION} &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>`,
  },
};

/** Consecutive Mapbox tile errors (with no successful tile in between) before switching. */
const MAPBOX_ERROR_LIMIT = 3;

function pinIcon(isActive) {
  return L.divIcon({
    className: 'dinespot-pin',
    html: `<span class="block h-7 w-7 -rotate-45 rounded-full rounded-bl-none border-2 border-white shadow-md ${
      isActive ? 'bg-stone-900 ring-4 ring-brand-500/40' : 'bg-brand-500'
    }"></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

const SEARCH_CENTER_ICON = L.divIcon({
  className: 'dinespot-search-center',
  html: '<span class="block h-5 w-5 rounded-full border-4 border-white bg-sky-600 shadow-md ring-4 ring-sky-600/30"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function isValidPoint(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

/** Keeps the Leaflet view in sync with props and with its (responsive) container size. */
function MapViewSync({ center, zoom, markers, fitToMarkers, activeMarker }) {
  const map = useMap();
  const markersKey = markers.map((m) => `${m.id}:${m.lat}:${m.lng}`).join('|');
  const centerLat = center?.[0];
  const centerLng = center?.[1];

  useEffect(() => {
    const container = map.getContainer();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (fitToMarkers && markers.length > 1) {
      map.fitBounds(
        markers.map((m) => [m.lat, m.lng]),
        { padding: [32, 32], maxZoom: 16 }
      );
    } else if (centerLat !== undefined && centerLng !== undefined) {
      map.setView([centerLat, centerLng], zoom ?? map.getZoom());
    }
    // Re-run only when the marker set or the requested view actually changes.
  }, [map, fitToMarkers, centerLat, centerLng, zoom, markersKey]);

  useEffect(() => {
    if (!activeMarker) return;
    const point = L.latLng(activeMarker.lat, activeMarker.lng);
    if (!map.getBounds().pad(-0.1).contains(point)) {
      map.panTo(point);
    }
  }, [map, activeMarker]);

  return null;
}

function PinDropHandler({ onPinDrop }) {
  useMapEvents({
    click(event) {
      onPinDrop({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

/**
 * Reusable Leaflet map for search results, venue pages and owner tools.
 *
 * @param {object} props
 * @param {Array<{id: string|number, lat: number, lng: number, title?: string, subtitle?: string}>} [props.markers]
 * @param {string|number|null} [props.activeId] Highlighted marker (e.g. the hovered result card).
 * @param {(id: string|number) => void} [props.onMarkerClick] Called when a pin is clicked.
 * @param {[number, number]} [props.center] Initial / controlled center [lat, lng].
 * @param {number} [props.zoom]
 * @param {boolean} [props.fitToMarkers] Fit the view to all markers.
 * @param {{lat: number, lng: number}|null} [props.droppedPin] Search-center pin to display.
 * @param {(point: {lat: number, lng: number}) => void} [props.onPinDrop] Enables click-to-drop.
 * @param {string} [props.className] Size classes for the map box.
 */
export default function LeafletMap({
  markers = [],
  activeId = null,
  onMarkerClick,
  center,
  zoom = DEFAULT_ZOOM,
  fitToMarkers = false,
  droppedPin = null,
  onPinDrop,
  className = 'h-80 w-full',
  scrollWheelZoom = false,
  ariaLabel = 'Map',
}) {
  const [provider, setProvider] = useState(MAPBOX_TOKEN ? 'mapbox' : 'carto');
  const mapboxErrors = useRef(0);
  const markerRefs = useRef({});

  const validMarkers = useMemo(
    () =>
      markers
        .map((m) => ({ ...m, lat: Number(m.lat), lng: Number(m.lng) }))
        .filter((m) => isValidPoint(m.lat, m.lng)),
    [markers]
  );

  const activeMarker = useMemo(
    () => validMarkers.find((m) => m.id === activeId) || null,
    [validMarkers, activeId]
  );

  useEffect(() => {
    if (activeId == null) return;
    markerRefs.current[activeId]?.openPopup();
  }, [activeId]);

  const handleTileError = useCallback(() => {
    if (provider !== 'mapbox') return;
    mapboxErrors.current += 1;
    if (mapboxErrors.current >= MAPBOX_ERROR_LIMIT) {
      setProvider('carto');
    }
  }, [provider]);

  const handleTileLoad = useCallback(() => {
    mapboxErrors.current = 0;
  }, []);

  const tiles = TILE_PROVIDERS[provider];
  const initialCenter =
    center || (validMarkers[0] ? [validMarkers[0].lat, validMarkers[0].lng] : DEFAULT_CENTER);

  return (
    <div className={`relative isolate overflow-hidden rounded-xl border border-stone-200 ${className}`}>
      <MapContainer
        center={initialCenter}
        zoom={zoom}
        scrollWheelZoom={scrollWheelZoom}
        className={`h-full w-full ${onPinDrop ? 'cursor-crosshair' : ''}`}
        aria-label={ariaLabel}
      >
        <TileLayer
          key={provider}
          url={tiles.url}
          attribution={tiles.attribution}
          tileSize={tiles.tileSize ?? 256}
          zoomOffset={tiles.zoomOffset ?? 0}
          maxZoom={tiles.maxZoom}
          subdomains={tiles.subdomains ?? 'abc'}
          eventHandlers={provider === 'mapbox' ? { tileerror: handleTileError, tileload: handleTileLoad } : {}}
        />

        <MapViewSync
          center={center}
          zoom={zoom}
          markers={validMarkers}
          fitToMarkers={fitToMarkers}
          activeMarker={activeMarker}
        />

        {onPinDrop && <PinDropHandler onPinDrop={onPinDrop} />}

        {validMarkers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.lat, marker.lng]}
            icon={pinIcon(marker.id === activeId)}
            title={marker.title}
            zIndexOffset={marker.id === activeId ? 1000 : 0}
            ref={(ref) => {
              if (ref) markerRefs.current[marker.id] = ref;
              else delete markerRefs.current[marker.id];
            }}
            eventHandlers={{ click: () => onMarkerClick?.(marker.id) }}
          >
            {marker.title && (
              <Popup>
                <p className="m-0 text-sm font-semibold text-stone-900">{marker.title}</p>
                {marker.subtitle && <p className="m-0 mt-0.5 text-xs text-stone-600">{marker.subtitle}</p>}
              </Popup>
            )}
          </Marker>
        ))}

        {droppedPin && isValidPoint(Number(droppedPin.lat), Number(droppedPin.lng)) && (
          <Marker
            position={[Number(droppedPin.lat), Number(droppedPin.lng)]}
            icon={SEARCH_CENTER_ICON}
            title="Selected location"
            keyboard={false}
          />
        )}
      </MapContainer>
    </div>
  );
}
