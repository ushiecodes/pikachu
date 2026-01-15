import { TrafficLight } from './TrafficLight';

interface VideoFeedProps {
  label: string;
  direction: 'north' | 'south' | 'east' | 'west';
  status: 'red' | 'yellow' | 'green';
  hasEmergency?: boolean;
  isConnected?: boolean;
}

export function VideoFeed({ label, direction, status, hasEmergency, isConnected = true }: VideoFeedProps) {
  return (
    <div className="relative w-full h-full bg-zinc-950 rounded-lg border-2 border-zinc-700 overflow-hidden group">
      {/* Video placeholder with scanline effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black">
        {/* Simulated video noise/static */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)'
        }}></div>
        
        {/* Grid overlay for "camera view" effect */}
        <div className="absolute inset-0 opacity-10">
          <div className="grid grid-cols-3 grid-rows-3 h-full w-full">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="border border-cyan-500/20"></div>
            ))}
          </div>
        </div>

        {/* Crosshair center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-8 h-8 border-2 border-cyan-500/30 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 w-12 h-[2px] bg-cyan-500/30 -translate-x-1/2"></div>
          <div className="absolute top-1/2 left-1/2 h-12 w-[2px] bg-cyan-500/30 -translate-y-1/2"></div>
        </div>

        {/* Road simulation */}
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-zinc-800/50 to-transparent">
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-yellow-500/20"></div>
          <div className="absolute bottom-4 left-0 right-0 h-[1px] bg-yellow-400/30"></div>
        </div>
      </div>

      {/* Top bar with status */}
      <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-3 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-sm font-mono text-white uppercase tracking-wide">{label}</span>
          </div>
          <TrafficLight status={status} size="sm" />
        </div>
      </div>

      {/* Bottom timestamp */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 z-10">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>CAM-{direction.toUpperCase()}-01</span>
          <span className="font-mono">{new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Emergency overlay */}
      {hasEmergency && (
        <div className="absolute inset-0 border-4 border-red-500 animate-pulse pointer-events-none z-20">
          <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 animate-pulse">
            🚨 EMERGENCY
          </div>
        </div>
      )}

      {/* Connection lost overlay */}
      {!isConnected && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-30">
          <div className="text-center">
            <div className="text-red-500 text-2xl mb-2">⚠</div>
            <div className="text-white font-mono text-sm">Connection Lost</div>
          </div>
        </div>
      )}

      {/* Recording indicator */}
      <div className="absolute top-3 right-3 flex items-center gap-2 bg-black/60 px-2 py-1 rounded z-10">
        <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
        <span className="text-xs font-mono text-red-400">REC</span>
      </div>
    </div>
  );
}
