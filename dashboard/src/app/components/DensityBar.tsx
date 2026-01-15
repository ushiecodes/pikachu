interface DensityBarProps {
  density: number;
  max?: number;
}

export function DensityBar({ density, max = 30 }: DensityBarProps) {
  const percentage = Math.min((density / max) * 100, 100);
  
  const getLevel = () => {
    if (percentage < 33) return { label: 'Low', color: 'bg-green-500' };
    if (percentage < 66) return { label: 'Medium', color: 'bg-yellow-500' };
    return { label: 'High', color: 'bg-red-500' };
  };

  const level = getLevel();

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-zinc-400">Density: {level.label}</span>
        <span className="text-zinc-300">{density} vehicles</span>
      </div>
      <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${level.color} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
