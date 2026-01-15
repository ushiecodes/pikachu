import { TrafficLight } from './TrafficLight';
import { Users, Clock, Ambulance, Truck, Siren, Wifi, WifiOff } from 'lucide-react';

interface LaneMetrics {
  name: string;
  direction: 'north' | 'south' | 'east' | 'west';
  status: 'red' | 'yellow' | 'green';
  vehicleCount: number;
  waitTime: number;
  emergencyDetection: {
    ambulance: boolean;
    fireTruck: boolean;
    siren: boolean;
  };
}

interface BottomStatusBarProps {
  lanes: {
    north: LaneMetrics;
    south: LaneMetrics;
    east: LaneMetrics;
    west: LaneMetrics;
  };
  connectionStatus: 'connected' | 'disconnected' | 'unstable';
}

export function BottomStatusBar({ lanes, connectionStatus }: BottomStatusBarProps) {
  const getConnectionColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'text-green-500';
      case 'unstable':
        return 'text-yellow-500';
      case 'disconnected':
        return 'text-red-500';
    }
  };

  const getConnectionBg = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-500/10 border-green-500';
      case 'unstable':
        return 'bg-yellow-500/10 border-yellow-500';
      case 'disconnected':
        return 'bg-red-500/10 border-red-500';
    }
  };

  const hasAnyEmergency = (emergency: LaneMetrics['emergencyDetection']) => {
    return emergency.ambulance || emergency.fireTruck || emergency.siren;
  };

  const laneArray = [lanes.north, lanes.south, lanes.east, lanes.west];

  return (
    <div className="bg-zinc-900 border-t-2 border-zinc-700">
      <div className="px-6 py-4">
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
          {/* Connection Status - Takes up one column */}
          <div className={`border-2 rounded-lg p-4 ${getConnectionBg()}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-zinc-400 uppercase">API Connection</span>
              {connectionStatus === 'connected' ? (
                <Wifi className={`w-5 h-5 ${getConnectionColor()} animate-pulse`} />
              ) : (
                <WifiOff className={`w-5 h-5 ${getConnectionColor()}`} />
              )}
            </div>
            <div className={`text-xl font-bold font-mono ${getConnectionColor()}`}>
              {connectionStatus.toUpperCase()}
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              {connectionStatus === 'connected' && 'All systems operational'}
              {connectionStatus === 'unstable' && 'Experiencing delays'}
              {connectionStatus === 'disconnected' && 'No connection'}
            </div>
          </div>

          {/* Lane Status Cards - Takes up remaining 4 columns */}
          {laneArray.map((lane) => {
            const hasEmergency = hasAnyEmergency(lane.emergencyDetection);
            
            return (
              <div
                key={lane.direction}
                className={`border-2 rounded-lg p-4 transition-all ${
                  hasEmergency
                    ? 'border-red-500 bg-red-500/10'
                    : lane.status === 'green'
                    ? 'border-green-500/50 bg-green-500/5'
                    : 'border-zinc-700 bg-zinc-900/50'
                }`}
              >
                {/* Lane header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white text-sm">{lane.name}</span>
                    {hasEmergency && (
                      <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded animate-pulse">
                        🚨
                      </span>
                    )}
                  </div>
                  <TrafficLight status={lane.status} size="sm" />
                </div>

                {/* Metrics grid */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Vehicle Count */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <Users className="w-3 h-3" />
                      <span>Vehicles</span>
                    </div>
                    <div className="text-2xl font-bold font-mono text-white">
                      {lane.vehicleCount}
                    </div>
                  </div>

                  {/* Wait Time */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <Clock className="w-3 h-3" />
                      <span>Wait</span>
                    </div>
                    <div className={`text-2xl font-bold font-mono ${
                      lane.status === 'green' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {lane.waitTime}s
                    </div>
                  </div>
                </div>

                {/* Emergency indicators */}
                {hasEmergency && (
                  <div className="mt-3 pt-3 border-t border-zinc-700">
                    <div className="flex items-center gap-2 flex-wrap">
                      {lane.emergencyDetection.ambulance && (
                        <div className="flex items-center gap-1 bg-red-500/20 border border-red-500 rounded px-2 py-0.5 text-xs text-red-300">
                          <Ambulance className="w-3 h-3" />
                          <span>AMB</span>
                        </div>
                      )}
                      {lane.emergencyDetection.fireTruck && (
                        <div className="flex items-center gap-1 bg-orange-500/20 border border-orange-500 rounded px-2 py-0.5 text-xs text-orange-300">
                          <Truck className="w-3 h-3" />
                          <span>FIRE</span>
                        </div>
                      )}
                      {lane.emergencyDetection.siren && (
                        <div className="flex items-center gap-1 bg-blue-500/20 border border-blue-500 rounded px-2 py-0.5 text-xs text-blue-300">
                          <Siren className="w-3 h-3" />
                          <span>SIREN</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
