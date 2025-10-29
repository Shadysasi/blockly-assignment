import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline } from 'react-leaflet';
import L from 'leaflet';
import AnimatedMarker from './AnimatedMarker';
import Controls from './Controls';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const INITIAL_CENTER = [17.385044, 78.486671];

const VehicleMap = () => {
  const [routeData, setRouteData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const intervalRef = useRef(null);

  // Fetch route data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/dummy-route.json');
        const data = await response.json();
        
        const transformedData = data.map(point => ({
          lat: point.latitude,
          lng: point.longitude,
          timestamp: point.timestamp
        }));
        
        setRouteData(transformedData);
      } catch (error) {
        console.error("Error loading route data:", error);
      }
    };
    
    loadData();
  }, []);

  
  useEffect(() => {
    if (isPlaying && routeData.length > 0 && currentIndex < routeData.length - 1) {
      const baseInterval = 1000;
      const interval = baseInterval / speedMultiplier;
      
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prevIndex => {
          if (prevIndex >= routeData.length - 1) {
            setIsPlaying(false);
            return prevIndex;
          }
          return prevIndex + 1;
        });
      }, interval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, currentIndex, routeData, speedMultiplier]);

  const currentPosition = routeData[currentIndex] || routeData[0];
  const traveledRoute = routeData.slice(0, currentIndex + 1);
  const fullRouteCoords = routeData.map(point => [point.lat, point.lng]);
  const traveledRouteCoords = traveledRoute.map(point => [point.lat, point.lng]);

  
  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const resetSimulation = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };
  
  const handleSpeedChange = (e) => {
    setSpeedMultiplier(parseFloat(e.target.value));
  };

  if (!currentPosition) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading map data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full relative">
      <MapContainer
        center={INITIAL_CENTER}
        zoom={14}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Full planned route */}
        {routeData.length > 0 && (
          <Polyline
            pathOptions={{ color: 'gray', weight: 4, opacity: 0.3 }}
            positions={fullRouteCoords}
          />
        )}
        
        {/* Traveled route */}
        {traveledRoute.length > 1 && (
          <Polyline
            pathOptions={{ color: 'blue', weight: 5, opacity: 0.8 }}
            positions={traveledRouteCoords}
          />
        )}
        
        {/* Animated vehicle marker */}
        <AnimatedMarker 
          position={[currentPosition.lat, currentPosition.lng]}
          duration={1000 / speedMultiplier}
        />
      </MapContainer>

      {/* Controls Panel */}
      <Controls
        isPlaying={isPlaying}
        currentPosition={currentPosition}
        currentIndex={currentIndex}
        routeData={routeData}
        speedMultiplier={speedMultiplier}
        onTogglePlay={togglePlay}
        onReset={resetSimulation}
        onSpeedChange={handleSpeedChange}
      />

      {/* Header */}
      <div className="absolute top-4 left-4 z-1000 p-4 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg">
        <h1 className="text-xl font-bold text-gray-800">Vehicle Movement Simulator</h1>
        <p className="text-sm text-gray-600">Track vehicle movement in real-time</p>
      </div>
    </div>
  );
};

export default VehicleMap;