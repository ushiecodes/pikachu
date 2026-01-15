interface TrafficLightProps {
  status: 'red' | 'yellow' | 'green';
  size?: 'sm' | 'md' | 'lg';
}

export function TrafficLight({ status, size = 'md' }: TrafficLightProps) {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6'
  };

  return (
    <div className="flex gap-1.5 items-center">
      <div
        className={`rounded-full ${sizeClasses[size]} ${
          status === 'red'
            ? 'bg-red-500 shadow-lg shadow-red-500/50'
            : 'bg-red-900/30'
        }`}
      />
      <div
        className={`rounded-full ${sizeClasses[size]} ${
          status === 'yellow'
            ? 'bg-yellow-500 shadow-lg shadow-yellow-500/50'
            : 'bg-yellow-900/30'
        }`}
      />
      <div
        className={`rounded-full ${sizeClasses[size]} ${
          status === 'green'
            ? 'bg-green-500 shadow-lg shadow-green-500/50 animate-pulse'
            : 'bg-green-900/30'
        }`}
      />
    </div>
  );
}
