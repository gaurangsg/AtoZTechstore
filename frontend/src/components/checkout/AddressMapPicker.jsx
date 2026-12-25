import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function AddressMapPicker({ initialPosition, onSelect }) {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);
  const markerInstance = useRef(null);
  const onSelectRef = useRef(onSelect);
  const [mapError, setMapError] = useState('');

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return undefined;
    const fallback = [20.5937, 78.9629];
    const center = initialPosition ? [initialPosition.lat, initialPosition.lng] : fallback;
    const map = L.map(mapElement.current, { scrollWheelZoom: true }).setView(center, initialPosition ? 15 : 5);
    mapInstance.current = map;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    if (initialPosition) markerInstance.current = L.circleMarker(center, { radius: 8, color: '#167c4a', fillColor: '#20a766', fillOpacity: 0.9 }).addTo(map);
    map.on('click', event => {
      const position = { lat: event.latlng.lat, lng: event.latlng.lng };
      if (markerInstance.current) markerInstance.current.setLatLng(event.latlng);
      else markerInstance.current = L.circleMarker(event.latlng, { radius: 8, color: '#167c4a', fillColor: '#20a766', fillOpacity: 0.9 }).addTo(map);
      setMapError('');
      onSelectRef.current(position);
    });
    window.setTimeout(() => map.invalidateSize(), 0);

    return () => {
      map.remove();
      mapInstance.current = null;
      markerInstance.current = null;
    };
  }, []);

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setMapError('Location is not available in this browser. Click the map to place a pin.');
      return;
    }
    navigator.geolocation.getCurrentPosition(position => {
      const point = { lat: position.coords.latitude, lng: position.coords.longitude };
      mapInstance.current?.setView([point.lat, point.lng], 16);
      if (markerInstance.current) markerInstance.current.setLatLng([point.lat, point.lng]);
      else markerInstance.current = L.circleMarker([point.lat, point.lng], { radius: 8, color: '#167c4a', fillColor: '#20a766', fillOpacity: 0.9 }).addTo(mapInstance.current);
      setMapError('');
      onSelectRef.current(point);
    }, () => setMapError('Could not access your location. Click the map to place a pin.'), { enableHighAccuracy: true, timeout: 10000 });
  }

  return (
    <div className="wa-address-map">
      <div className="wa-address-map-heading">
        <p>Click the map to pin the delivery location. Keep the street and house details in the address field too.</p>
        <button type="button" onClick={useCurrentLocation}>Use my location</button>
      </div>
      <div className="wa-address-map-canvas" ref={mapElement} aria-label="Map for selecting a delivery location" />
      {mapError && <p className="wa-address-map-error" role="status">{mapError}</p>}
      <small>Map tiles and location access are provided by third parties. The selected pin is added as a map link to your address.</small>
    </div>
  );
}
