import { TrafficLight } from './TrafficLight';
import { DensityBar } from './DensityBar';
import { Clock, Ambulance, Truck, Siren } from 'lucide-react';

interface LaneDetailProps {
  name: string;
  vehicleCount: number;
  status: 'red' | 'yellow' | 'green';
  waitTime: number;
  emergencyDetection: {
    ambulance: boolean;
    fireTruck: boolean;
    siren: boolean;
  };
}

export function LaneDetailPanel({ name, vehicleCount, status, waitTime, emergencyDetection }: LaneDetailProps) {
  const hasAnyEmergency = emergencyDetection.ambulance || emergencyDetection.fireTruck || emergencyDetection.siren;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h3 className="text-xl font-mono font-bold text-white mb-1">{name}</h3>
        <div className="text-sm text-zinc-400">Detailed lane monitoring</div>
      </div>

      {/* Vehicle Density */}
      <div className="bg-zinc-900/80 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h4 className="text-sm font-mono text-zinc-300 uppercase">Vehicle Density</h4>
        <DensityBar density={vehicleCount} />
      </div>

      {/* Current Signal Status */}
      <div className="bg-zinc-900/80 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h4 className="text-sm font-mono text-zinc-300 uppercase">Current Signal Status</h4>
        <div className="flex items-center justify-between">
          <TrafficLight status={status} size="lg" />
          <div className={`text-3xl font-bold font-mono ${
            status === 'green' ? 'text-green-400' : status === 'yellow' ? 'text-yellow-400' : 'text-red-400'
          }`}>
            {status.toUpperCase()}
          </div>
        </div>
        <div className={`text-sm font-mono px-3 py-2 rounded ${
          status === 'green' 
            ? 'bg-green-500/20 text-green-300' 
            : status === 'yellow'
            ? 'bg-yellow-500/20 text-yellow-300'
            : 'bg-red-500/20 text-red-300'
        }`}>
          {status === 'green' ? '✓ Flowing' : status === 'yellow' ? '⚠ Transition' : '● Waiting'}
        </div>
      </div>

      {/* Wait Time */}
      <div className="bg-zinc-900/80 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h4 className="text-sm font-mono text-zinc-300 uppercase flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Wait Time
        </h4>
        <div className="flex items-baseline gap-2">
          <span className={`text-4xl font-bold font-mono ${
            status === 'green' ? 'text-green-400' : 'text-red-400'
          }`}>
            {waitTime}
          </span>
          <span className="text-zinc-500">seconds</span>
        </div>
        {status !== 'green' && waitTime > 0 && (
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-red-500 animate-pulse" style={{ width: '100%' }} />
          </div>
        )}
      </div>

      {/* Emergency Detection */}
      <div className={`border rounded-lg p-4 space-y-3 ${
        hasAnyEmergency 
          ? 'border-red-500 bg-red-500/10' 
          : 'border-zinc-700 bg-zinc-900/80'
      }`}>
        <h4 className="text-sm font-mono text-zinc-300 uppercase flex items-center gap-2">
          {hasAnyEmergency && <span className="animate-pulse">🚨</span>}
          Emergency Detection Status
        </h4>

        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded bg-zinc-800/50">
            <div className="flex items-center gap-2">
              <Ambulance className="w-4 h-4 text-red-400" />
              <span className="text-sm text-zinc-300">Ambulance</span>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded ${
              emergencyDetection.ambulance 
                ? 'bg-red-500 text-white' 
                : 'bg-zinc-700 text-zinc-400'
            }`}>
              {emergencyDetection.ambulance ? 'YES' : 'NO'}
            </span>
          </div>

          <div className="flex items-center justify-between p-2 rounded bg-zinc-800/50">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-orange-400" />
              <span className="text-sm text-zinc-300">Fire Truck</span>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded ${
              emergencyDetection.fireTruck 
                ? 'bg-red-500 text-white' 
                : 'bg-zinc-700 text-zinc-400'
            }`}>
              {emergencyDetection.fireTruck ? 'YES' : 'NO'}
            </span>
          </div>

          <div className="flex items-center justify-between p-2 rounded bg-zinc-800/50">
            <div className="flex items-center gap-2">
              <Siren className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-zinc-300">Siren Detected</span>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded ${
              emergencyDetection.siren 
                ? 'bg-red-500 text-white' 
                : 'bg-zinc-700 text-zinc-400'
            }`}>
              {emergencyDetection.siren ? 'YES' : 'NO'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
