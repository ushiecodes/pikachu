import { Wifi, WifiOff, Camera, Mic, Cloud, CloudOff, Activity } from 'lucide-react';

interface SystemStatus {
  systemHealth: 'online' | 'offline';
  edgeGateway: 'connected' | 'disconnected';
  camerasActive: number;
  camerasTotal: number;
  microphone: 'active' | 'inactive';
  cloudSync: 'active' | 'delayed' | 'offline';
}

interface StatusFooterProps {
  status: SystemStatus;
}

export function StatusFooter({ status }: StatusFooterProps) {
  return (
    <div className="bg-zinc-900 border-t border-zinc-700 px-6 py-3">
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* System Health */}
        <div className="flex items-center gap-2">
          <Activity className={`w-4 h-4 ${
            status.systemHealth === 'online' ? 'text-green-500 animate-pulse' : 'text-red-500'
          }`} />
          <span className="text-sm text-zinc-400">System Health:</span>
          <span className={`text-sm font-bold ${
            status.systemHealth === 'online' ? 'text-green-400' : 'text-red-400'
          }`}>
            {status.systemHealth.toUpperCase()}
          </span>
        </div>

        {/* Edge Gateway */}
        <div className="flex items-center gap-2">
          {status.edgeGateway === 'connected' ? (
            <Wifi className="w-4 h-4 text-green-500" />
          ) : (
            <WifiOff className="w-4 h-4 text-red-500" />
          )}
          <span className="text-sm text-zinc-400">Edge Gateway:</span>
          <span className={`text-sm font-bold ${
            status.edgeGateway === 'connected' ? 'text-green-400' : 'text-red-400'
          }`}>
            {status.edgeGateway === 'connected' ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {/* Cameras */}
        <div className="flex items-center gap-2">
          <Camera className={`w-4 h-4 ${
            status.camerasActive === status.camerasTotal ? 'text-green-500' : 'text-yellow-500'
          }`} />
          <span className="text-sm text-zinc-400">Cameras:</span>
          <span className={`text-sm font-bold ${
            status.camerasActive === status.camerasTotal ? 'text-green-400' : 'text-yellow-400'
          }`}>
            {status.camerasActive}/{status.camerasTotal} Active
          </span>
        </div>

        {/* Microphone */}
        <div className="flex items-center gap-2">
          <Mic className={`w-4 h-4 ${
            status.microphone === 'active' ? 'text-green-500' : 'text-red-500'
          }`} />
          <span className="text-sm text-zinc-400">Microphone:</span>
          <span className={`text-sm font-bold ${
            status.microphone === 'active' ? 'text-green-400' : 'text-red-400'
          }`}>
            {status.microphone === 'active' ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Cloud Sync */}
        <div className="flex items-center gap-2">
          {status.cloudSync === 'offline' ? (
            <CloudOff className="w-4 h-4 text-red-500" />
          ) : (
            <Cloud className={`w-4 h-4 ${
              status.cloudSync === 'active' ? 'text-green-500' : 'text-yellow-500'
            }`} />
          )}
          <span className="text-sm text-zinc-400">Cloud Sync:</span>
          <span className={`text-sm font-bold ${
            status.cloudSync === 'active' 
              ? 'text-green-400' 
              : status.cloudSync === 'delayed'
              ? 'text-yellow-400'
              : 'text-red-400'
          }`}>
            {status.cloudSync.charAt(0).toUpperCase() + status.cloudSync.slice(1)}
          </span>
        </div>
      </div>
    </div>
  );
}
