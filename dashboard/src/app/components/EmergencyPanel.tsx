import { AlertTriangle, Ambulance, Truck, Shield, Clock } from 'lucide-react';

interface EmergencyVehicle {
  type: 'ambulance' | 'firetruck' | 'police';
  detected: boolean;
}

interface EmergencyState {
  isActive: boolean;
  activeLane?: string;
  reason?: string;
  allLanesConflict?: boolean;
  conflictLanes?: {
    lane: string;
    vehicles: EmergencyVehicle[];
  }[];
  resolution?: string;
  timeline?: {
    lane: string;
    order: number;
    status: 'active' | 'queued';
  }[];
}

interface EmergencyPanelProps {
  emergencyState: EmergencyState;
}

export function EmergencyPanel({ emergencyState }: EmergencyPanelProps) {
  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'ambulance':
        return <Ambulance className="w-4 h-4" />;
      case 'firetruck':
        return <Truck className="w-4 h-4" />;
      case 'police':
        return <Shield className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h3 className="text-xl font-mono font-bold text-white mb-1">Emergency & Edge Cases</h3>
        <div className="text-sm text-zinc-400">Critical situation monitoring</div>
      </div>

      {/* Emergency Mode Active */}
      {emergencyState.isActive && !emergencyState.allLanesConflict && (
        <div className="border-2 border-red-500 bg-red-500/10 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-500 animate-pulse" />
            <div>
              <div className="text-lg font-bold text-red-400 font-mono">🚨 EMERGENCY MODE ACTIVE</div>
              <div className="text-sm text-red-300">Priority override in effect</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-zinc-900/80 border border-zinc-700 rounded p-3">
              <div className="text-xs text-zinc-400 mb-1">Priority Lane</div>
              <div className="text-lg font-bold text-green-400">{emergencyState.activeLane}</div>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-700 rounded p-3">
              <div className="text-xs text-zinc-400 mb-1">Reason</div>
              <div className="text-sm text-yellow-400">{emergencyState.reason}</div>
            </div>
          </div>
        </div>
      )}

      {/* Edge Case 1: All Lanes Conflict */}
      {emergencyState.allLanesConflict && (
        <div className="border-2 border-red-600 bg-red-600/20 rounded-lg p-4 space-y-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-red-500 animate-bounce" />
            <div>
              <div className="text-lg font-bold text-red-400 font-mono">CRITICAL SITUATION</div>
              <div className="text-sm text-red-300">Emergency Vehicles Detected on ALL Lanes</div>
            </div>
          </div>

          <div className="space-y-2">
            {emergencyState.conflictLanes?.map((lane) => (
              <div key={lane.lane} className="bg-zinc-900/80 border border-red-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white">{lane.lane}</span>
                  <div className="flex gap-2">
                    {lane.vehicles.map((vehicle, idx) => (
                      vehicle.detected && (
                        <div
                          key={idx}
                          className="flex items-center gap-1 bg-red-500/20 border border-red-500 rounded px-2 py-1 text-xs text-red-300"
                        >
                          {getVehicleIcon(vehicle.type)}
                          <span className="capitalize">{vehicle.type}</span>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-yellow-500/20 border border-yellow-500 rounded-lg p-3">
            <div className="text-sm font-bold text-yellow-400 mb-1">System Decision</div>
            <div className="text-sm text-yellow-200">{emergencyState.resolution}</div>
          </div>
        </div>
      )}

      {/* Edge Case 2: Mixed Emergency (2 of 4 lanes) */}
      {emergencyState.conflictLanes && emergencyState.conflictLanes.length === 2 && !emergencyState.allLanesConflict && (
        <div className="border-2 border-orange-500 bg-orange-500/10 rounded-lg p-4 space-y-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-orange-500 animate-pulse" />
            <div>
              <div className="text-lg font-bold text-orange-400 font-mono">MIXED EMERGENCY DETECTED</div>
              <div className="text-sm text-orange-300">Multiple emergency vehicles</div>
            </div>
          </div>

          <div className="grid gap-3">
            {emergencyState.conflictLanes.map((lane) => (
              <div key={lane.lane} className="bg-zinc-900/80 border border-zinc-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{lane.lane}</span>
                  <div className="flex gap-2">
                    {lane.vehicles.map((vehicle, idx) => (
                      vehicle.detected && (
                        <div
                          key={idx}
                          className="flex items-center gap-1 bg-orange-500/20 border border-orange-500 rounded px-2 py-1 text-xs text-orange-300"
                        >
                          {getVehicleIcon(vehicle.type)}
                          <span className="capitalize">{vehicle.type}</span>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Priority Timeline */}
          {emergencyState.timeline && (
            <div className="bg-zinc-900/80 border border-zinc-700 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-blue-400">
                <Clock className="w-4 h-4" />
                Priority Timeline
              </div>
              <div className="space-y-2">
                {emergencyState.timeline.map((item) => (
                  <div
                    key={item.lane}
                    className={`flex items-center justify-between p-2 rounded ${
                      item.status === 'active'
                        ? 'bg-green-500/20 border border-green-500'
                        : 'bg-zinc-800 border border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        item.status === 'active' ? 'bg-green-500 text-white' : 'bg-zinc-600 text-zinc-300'
                      }`}>
                        {item.order}
                      </div>
                      <span className="text-sm text-white">{item.lane}</span>
                    </div>
                    <span className={`text-xs font-mono px-2 py-1 rounded ${
                      item.status === 'active'
                        ? 'bg-green-500 text-white'
                        : 'bg-zinc-600 text-zinc-300'
                    }`}>
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-blue-500/20 border border-blue-500 rounded-lg p-3">
            <div className="text-sm font-bold text-blue-400 mb-1">System Decision</div>
            <div className="text-sm text-blue-200">{emergencyState.resolution}</div>
          </div>
        </div>
      )}

      {/* Normal State */}
      {!emergencyState.isActive && (
        <div className="border border-zinc-700 bg-zinc-900/50 rounded-lg p-6 text-center">
          <div className="text-green-500 mb-2">✓</div>
          <div className="text-zinc-400">No emergency situations detected</div>
          <div className="text-sm text-zinc-500 mt-1">System operating normally</div>
        </div>
      )}

      {/* System Logic Visualization */}
      <div className="bg-zinc-900/80 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h4 className="text-sm font-mono text-zinc-300 uppercase">System Logic Flow</h4>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-blue-500/20 border border-blue-500 rounded px-3 py-2 text-xs">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span className="text-blue-300">Camera Detection</span>
          </div>
          <div className="text-zinc-600">→</div>
          <div className="flex items-center gap-2 bg-purple-500/20 border border-purple-500 rounded px-3 py-2 text-xs">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
            <span className="text-purple-300">Siren Detection</span>
          </div>
          <div className="text-zinc-600">→</div>
          <div className="flex items-center gap-2 bg-yellow-500/20 border border-yellow-500 rounded px-3 py-2 text-xs">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
            <span className="text-yellow-300">Edge Gateway Decision</span>
          </div>
          <div className="text-zinc-600">→</div>
          <div className="flex items-center gap-2 bg-green-500/20 border border-green-500 rounded px-3 py-2 text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-300">Signal Output</span>
          </div>
        </div>
        <div className="text-xs text-zinc-500 mt-2">
          Local processing active • Cloud dashboard = monitoring only
        </div>
      </div>
    </div>
  );
}
