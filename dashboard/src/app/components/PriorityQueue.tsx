import { Lock, CheckCircle2, Clock } from 'lucide-react';

interface QueueItem {
  lane: string;
  status: 'active' | 'locked';
  distance?: number;
  weight?: string;
  detectionTime?: string;
}

interface PriorityQueueProps {
  title: string;
  items: QueueItem[];
  mode: 'deadlock' | 'mixed';
}

export function PriorityQueue({ title, items, mode }: PriorityQueueProps) {
  return (
    <div className="h-full flex flex-col bg-zinc-900/50 backdrop-blur-sm border border-zinc-700 rounded-lg p-4">
      <div className="mb-4">
        <h3 className="text-sm font-mono text-red-500 uppercase tracking-wider mb-1">
          {title}
        </h3>
        <div className="h-[2px] w-full bg-gradient-to-r from-red-500 to-transparent"></div>
      </div>

      <div className="flex-1 space-y-3 overflow-auto">
        {items.map((item, index) => (
          <div
            key={index}
            className={`border rounded-lg p-3 transition-all ${
              item.status === 'active'
                ? 'border-green-500 bg-green-500/10'
                : 'border-red-500/50 bg-red-500/5'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="text-sm font-mono text-zinc-400">
                  #{index + 1}
                </div>
                <div className="font-mono text-white">
                  {item.lane} Lane
                </div>
              </div>
              
              {item.status === 'active' ? (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              ) : (
                <Lock className="w-5 h-5 text-red-500" />
              )}
            </div>

            {mode === 'deadlock' && item.distance !== undefined && (
              <div className="flex items-center gap-2 mb-2">
                <div className="text-xs font-mono text-zinc-500">DISTANCE:</div>
                <div className="text-xs font-mono text-blue-400">{item.distance}m</div>
              </div>
            )}

            {mode === 'mixed' && item.weight && (
              <div className="flex items-center gap-2 mb-2">
                <div className="text-xs font-mono text-zinc-500">CLASS:</div>
                <div className="text-xs font-mono text-purple-400">{item.weight}</div>
              </div>
            )}

            {item.detectionTime && (
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-3 h-3 text-zinc-500" />
                <div className="text-xs font-mono text-zinc-400">
                  {item.detectionTime}
                </div>
              </div>
            )}

            <div className="mt-2 pt-2 border-t border-zinc-700">
              <div className={`text-xs font-mono uppercase tracking-wide ${
                item.status === 'active' ? 'text-green-400' : 'text-red-400'
              }`}>
                STATUS: {item.status === 'active' ? 'GREEN' : 'LOCKED (WAIT)'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {mode === 'deadlock' && (
        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded text-xs font-mono text-blue-300">
          <div className="font-bold mb-1">RESOLUTION ALGORITHM:</div>
          <div>Distance-based round-robin sequence. Closest vehicle gets priority.</div>
        </div>
      )}

      {mode === 'mixed' && (
        <div className="mt-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded text-xs font-mono text-purple-300">
          <div className="font-bold mb-1">RESOLUTION RULE:</div>
          <div>Equal emergency priority → First-Come-First-Served</div>
        </div>
      )}
    </div>
  );
}
