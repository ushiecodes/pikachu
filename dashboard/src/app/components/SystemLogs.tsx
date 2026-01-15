import { useEffect, useRef, useState } from 'react';
import { Terminal, Activity } from 'lucide-react';

interface LogEntry {
  timestamp: string;
  type: 'info' | 'warning' | 'success' | 'critical';
  message: string;
}

interface SystemLogsProps {
  logs: LogEntry[];
}

export function SystemLogs({ logs }: SystemLogsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const getLogColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-green-400';
      case 'warning':
        return 'text-yellow-400';
      case 'critical':
        return 'text-red-400';
      default:
        return 'text-blue-400';
    }
  };

  const getLogPrefix = (type: string) => {
    switch (type) {
      case 'success':
        return '[✓]';
      case 'warning':
        return '[!]';
      case 'critical':
        return '[!!]';
      default:
        return '[i]';
    }
  };

  return (
    <div className="h-full flex flex-col bg-zinc-900/50 backdrop-blur-sm border border-zinc-700 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-zinc-700">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-mono text-cyan-400 uppercase tracking-wider">
            System Decision Logs
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="w-3 h-3 text-green-500 animate-pulse" />
          <span className="text-xs font-mono text-green-500">ACTIVE</span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-auto p-4 space-y-1 font-mono text-xs"
        onScroll={(e) => {
          const target = e.target as HTMLDivElement;
          const isAtBottom = target.scrollHeight - target.scrollTop === target.clientHeight;
          setAutoScroll(isAtBottom);
        }}
      >
        {logs.map((log, index) => (
          <div key={index} className="flex gap-2 hover:bg-zinc-800/50 px-1 py-0.5 rounded">
            <span className="text-zinc-500 shrink-0">{log.timestamp}</span>
            <span className={`${getLogColor(log.type)} shrink-0`}>
              {getLogPrefix(log.type)}
            </span>
            <span className="text-zinc-300">{log.message}</span>
          </div>
        ))}
      </div>

      <div className="p-2 border-t border-zinc-700 text-xs font-mono text-zinc-500 text-center">
        {autoScroll ? 'Auto-scroll enabled' : 'Auto-scroll disabled (scroll to bottom to re-enable)'}
      </div>
    </div>
  );
}
