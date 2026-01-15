import { Ambulance, Truck } from 'lucide-react';

interface Vehicle {
  id: string;
  type: 'ambulance' | 'firetruck';
  lane: 'north' | 'south' | 'east' | 'west';
  distance: number;
  status: 'green' | 'locked';
  confidence?: number;
  detectionTime?: string;
}

interface IntersectionMapProps {
  vehicles: Vehicle[];
}

export function IntersectionMap({ vehicles }: IntersectionMapProps) {
  const getVehiclePosition = (lane: string) => {
    switch (lane) {
      case 'north':
        return { x: '50%', y: '8%', rotation: '180deg', transform: 'translate(-50%, 0)' };
      case 'south':
        return { x: '50%', y: '92%', rotation: '0deg', transform: 'translate(-50%, -100%)' };
      case 'east':
        return { x: '92%', y: '50%', rotation: '270deg', transform: 'translate(-100%, -50%)' };
      case 'west':
        return { x: '8%', y: '50%', rotation: '90deg', transform: 'translate(0, -50%)' };
      default:
        return { x: '50%', y: '50%', rotation: '0deg', transform: 'translate(-50%, -50%)' };
    }
  };

  const getDistancePosition = (lane: string) => {
    switch (lane) {
      case 'north':
        return { x: '50%', y: '15%', transform: 'translate(-50%, 0)' };
      case 'south':
        return { x: '50%', y: '85%', transform: 'translate(-50%, -100%)' };
      case 'east':
        return { x: '85%', y: '50%', transform: 'translate(-100%, -50%)' };
      case 'west':
        return { x: '15%', y: '50%', transform: 'translate(0, -50%)' };
      default:
        return { x: '50%', y: '50%', transform: 'translate(-50%, -50%)' };
    }
  };

  return (
    <div className="relative w-full h-full bg-zinc-900 rounded-lg overflow-hidden">
      {/* Road grid */}
      <div className="absolute inset-0">
        {/* Vertical road */}
        <div className="absolute top-0 left-[42%] w-[16%] h-full bg-zinc-800">
          <div className="absolute top-0 left-1/2 w-[2px] h-full bg-yellow-600/30"></div>
          {/* Dashed center line */}
          <div className="absolute top-0 left-1/2 w-[2px] h-full flex flex-col gap-4 -translate-x-1/2">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="h-6 w-[2px] bg-yellow-400"></div>
            ))}
          </div>
        </div>
        
        {/* Horizontal road */}
        <div className="absolute left-0 top-[42%] h-[16%] w-full bg-zinc-800">
          <div className="absolute left-0 top-1/2 h-[2px] w-full bg-yellow-600/30"></div>
          {/* Dashed center line */}
          <div className="absolute left-0 top-1/2 h-[2px] w-full flex flex-row gap-4 -translate-y-1/2">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="w-6 h-[2px] bg-yellow-400"></div>
            ))}
          </div>
        </div>

        {/* Intersection center */}
        <div className="absolute top-[42%] left-[42%] w-[16%] h-[16%] bg-zinc-800 border-2 border-yellow-600/50"></div>

        {/* Stop lines */}
        <div className="absolute top-[41%] left-[42%] w-[16%] h-[2px] bg-red-500"></div>
        <div className="absolute top-[57%] left-[42%] w-[16%] h-[2px] bg-red-500"></div>
        <div className="absolute top-[42%] left-[41%] w-[2px] h-[16%] bg-red-500"></div>
        <div className="absolute top-[42%] left-[57%] w-[2px] h-[16%] bg-red-500"></div>
      </div>

      {/* Vehicles */}
      {vehicles.map((vehicle) => {
        const position = getVehiclePosition(vehicle.lane);
        const distancePos = getDistancePosition(vehicle.lane);
        
        return (
          <div key={vehicle.id}>
            {/* Vehicle with bounding box */}
            <div
              className="absolute"
              style={{
                left: position.x,
                top: position.y,
                transform: position.transform,
              }}
            >
              <div className="relative">
                {/* AI Vision bounding box */}
                <div className="border-2 border-emerald-400 rounded p-2 bg-emerald-400/10 backdrop-blur-sm">
                  <div
                    style={{ transform: `rotate(${position.rotation})` }}
                    className="transition-all"
                  >
                    {vehicle.type === 'ambulance' ? (
                      <Ambulance 
                        className={`w-10 h-10 ${
                          vehicle.status === 'green' ? 'text-red-500' : 'text-red-400/50'
                        }`}
                      />
                    ) : (
                      <Truck 
                        className={`w-10 h-10 ${
                          vehicle.status === 'green' ? 'text-orange-500' : 'text-orange-400/50'
                        }`}
                      />
                    )}
                  </div>
                  
                  {/* Classification label */}
                  {vehicle.confidence && (
                    <div className="absolute -top-8 left-0 text-xs font-mono text-emerald-400 whitespace-nowrap">
                      <div className="bg-zinc-900/90 px-2 py-1 rounded">
                        {vehicle.type === 'ambulance' ? 'Ambulance' : 'Firetruck'} | Conf: {vehicle.confidence}%
                      </div>
                    </div>
                  )}
                </div>

                {/* Status indicator light */}
                <div className="absolute -right-3 top-1/2 -translate-y-1/2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      vehicle.status === 'green'
                        ? 'bg-green-500 shadow-lg shadow-green-500/50 animate-pulse'
                        : 'bg-red-500 shadow-lg shadow-red-500/50'
                    }`}
                  ></div>
                </div>
              </div>
            </div>

            {/* Distance tag */}
            <div
              className="absolute"
              style={{
                left: distancePos.x,
                top: distancePos.y,
                transform: distancePos.transform,
              }}
            >
              <div className="bg-blue-500/20 border border-blue-400 px-3 py-1 rounded-full text-sm font-mono text-blue-300">
                {vehicle.distance}m
              </div>
            </div>
          </div>
        );
      })}

      {/* Lane labels */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-mono text-zinc-500">NORTH</div>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-mono text-zinc-500">SOUTH</div>
      <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">EAST</div>
      <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500">WEST</div>
    </div>
  );
}
