import { TrafficLight } from './TrafficLight';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface LaneCardProps {
  name: string;
  direction: 'north' | 'south' | 'east' | 'west';
  status: 'red' | 'yellow' | 'green';
  vehicleCount: number;
  isActive?: boolean;
  hasEmergency?: boolean;
}

export function LaneCard({ name, direction, status, vehicleCount, isActive, hasEmergency }: LaneCardProps) {
  const getDirectionIcon = () => {
    switch (direction) {
      case 'north':
        return <ArrowUp className="w-8 h-8" />;
      case 'south':
        return <ArrowDown className="w-8 h-8" />;
      case 'east':
        return <ArrowRight className="w-8 h-8" />;
      case 'west':
        return <ArrowLeft className="w-8 h-8" />;
    }
  };

  return (
    <div
      className={`relative p-6 rounded-lg border-2 transition-all ${
        isActive
          ? 'border-green-500 bg-green-500/10 shadow-lg shadow-green-500/20'
          : 'border-zinc-700 bg-zinc-900/50'
      } ${hasEmergency ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-zinc-950' : ''}`}
    >
      {hasEmergency && (
        <div className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
          🚨 EMERGENCY
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="font-mono text-lg font-semibold text-white">{name}</h3>
        <div className="text-zinc-400">{getDirectionIcon()}</div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">Signal Status</span>
          <TrafficLight status={status} size="md" />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">Vehicles</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-white">{vehicleCount}</span>
            {status === 'green' && vehicleCount > 0 && (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
            )}
          </div>
        </div>

        <div className={`text-xs font-mono px-2 py-1 rounded ${
          status === 'green' 
            ? 'bg-green-500/20 text-green-400' 
            : status === 'yellow'
            ? 'bg-yellow-500/20 text-yellow-400'
            : 'bg-red-500/20 text-red-400'
        }`}>
          {status.toUpperCase()} {status === 'green' ? '– Flowing' : status === 'yellow' ? '– Transition' : '– Waiting'}
        </div>
      </div>
    </div>
  );
}
