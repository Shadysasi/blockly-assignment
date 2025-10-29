import { calculateSpeedKmH, calculateTotalDistance } from '../utils/calculations';

const Controls = ({ 
  isPlaying, 
  currentPosition, 
  currentIndex, 
  routeData, 
  speedMultiplier,
  onTogglePlay, 
  onReset, 
  onSpeedChange 
}) => {
  const progress = routeData.length > 0 ? ((currentIndex + 1) / routeData.length) * 100 : 0;
  const speed = calculateSpeedKmH(currentIndex, routeData);
  const totalDistance = calculateTotalDistance(routeData, currentIndex);

  return (
    <div className="absolute top-4 right-4 z-1000 p-6 bg-white shadow-xl rounded-lg w-full max-w-xs md:max-w-sm space-y-4">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-2">Vehicle Controls</h2>
      
      {/* Status Information */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-600">Status:</span>
          <span className={`px-2 py-1 rounded text-xs font-semibold ${
            isPlaying ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            {isPlaying ? 'Moving' : 'Paused'}
          </span>
        </div>
        
        <div>
          <span className="text-sm font-medium text-gray-600">Current Position:</span>
          <p className="text-sm font-mono text-blue-600 mt-1">
            {currentPosition.lat?.toFixed(6)}, {currentPosition.lng?.toFixed(6)}
          </p>
        </div>
        
        <div className="flex justify-between">
          <span className="text-sm font-medium text-gray-600">Speed:</span>
          <span className="text-sm font-semibold text-gray-800">{speed} km/h</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-sm font-medium text-gray-600">Distance:</span>
          <span className="text-sm font-semibold text-gray-800">{totalDistance} km</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-sm font-medium text-gray-600">Last Updated:</span>
          <span className="text-sm text-gray-700">
            {currentPosition.timestamp ? new Date(currentPosition.timestamp).toLocaleTimeString() : 'N/A'}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium text-gray-600">Progress</span>
          <span className="font-semibold text-gray-800">{progress.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Speed Control */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-600 block">
          Simulation Speed: <span className="font-semibold text-blue-600">{speedMultiplier}x</span>
        </label>
        <input
          type="range"
          min="0.5"
          max="5"
          step="0.5"
          value={speedMultiplier}
          onChange={onSpeedChange}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
        />
      </div>

      {/* Control Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onTogglePlay}
          className={`flex-1 px-4 py-3 text-white font-semibold rounded-lg transition-all duration-200 ${
            isPlaying 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-green-500 hover:bg-green-600'
          } shadow-md`}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          onClick={onReset}
          className="px-4 py-3 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600 transition-all duration-200 shadow-md"
        >
          ⏹ Reset
        </button>
      </div>
    </div>
  );
};

export default Controls;