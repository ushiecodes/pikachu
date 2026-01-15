import { LaneCard } from './LaneCard';

interface Lane {
  name: string;
  direction: 'north' | 'south' | 'east' | 'west';
  status: 'red' | 'yellow' | 'green';
  vehicleCount: number;
  hasEmergency?: boolean;
}

interface JunctionGridProps {
  lanes: {
    north: Lane;
    south: Lane;
    east: Lane;
    west: Lane;
  };
}

export function JunctionGrid({ lanes }: JunctionGridProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-mono font-bold text-white">Junction Overview</h2>
        <div className="text-sm text-zinc-400 font-mono">Real-time monitoring</div>
      </div>

      <div className="relative">
        {/* Junction intersection visualization */}
        <div className="grid grid-cols-2 gap-6">
          {/* North */}
          <LaneCard
            {...lanes.north}
            isActive={lanes.north.status === 'green'}
          />

          {/* East */}
          <LaneCard
            {...lanes.east}
            isActive={lanes.east.status === 'green'}
          />

          {/* South */}
          <LaneCard
            {...lanes.south}
            isActive={lanes.south.status === 'green'}
          />

          {/* West */}
          <LaneCard
            {...lanes.west}
            isActive={lanes.west.status === 'green'}
          />
        </div>

        {/* Center intersection indicator */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-zinc-800 border-4 border-yellow-500/30 rounded-lg flex items-center justify-center pointer-events-none">
          <div className="text-xs font-mono text-zinc-500 rotate-45">STOP</div>
        </div>
      </div>
    </div>
  );
}
