import { useEffect, useRef } from 'react';
import { Marker, useMap } from 'react-leaflet';
import L from 'leaflet';

const AnimatedMarker = ({ position, duration = 2000 }) => {
  const markerRef = useRef(null);
  const map = useMap();

  useEffect(() => {
    if (markerRef.current && position) {
      const marker = markerRef.current;
      const startLatLng = marker.getLatLng();
      const endLatLng = L.latLng(position);

      // If it's the first move or same position, just set the position
      if (startLatLng.equals(endLatLng) || (startLatLng.lat === 0 && startLatLng.lng === 0)) {
        marker.setLatLng(endLatLng);
        return;
      }

      const startTime = performance.now();

      const animate = (currentTime) => {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(1, elapsedTime / duration);

        const lat = startLatLng.lat + (endLatLng.lat - startLatLng.lat) * progress;
        const lng = startLatLng.lng + (endLatLng.lng - startLatLng.lng) * progress;

        marker.setLatLng([lat, lng]);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          marker.setLatLng(endLatLng);
        }
      };

      requestAnimationFrame(animate);
      map.panTo(endLatLng, { animate: true, duration: 1 });
    }
  }, [position, duration, map]);

  // Custom vehicle icon
  const vehicleIcon = L.divIcon({
    className: 'vehicle-marker text-2xl',
    html: '<div class="text-red-600">🚗</div>',
    iconSize: [32, 32],
  });

  return <Marker ref={markerRef} position={position} icon={vehicleIcon} />;
};

export default AnimatedMarker;