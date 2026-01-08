import React from 'react';

interface WaterGlassProps {
  current: number;
  goal: number;
  className?: string;
}

export function WaterGlass({ current, goal, className = '' }: WaterGlassProps) {
  const percentage = Math.min((current / goal) * 100, 150); // Até 150% para transbordamento
  const isOverflowing = current > goal;

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Copo */}
      <div className="relative w-32 h-48 bg-gradient-to-b from-blue-100 to-blue-200 rounded-b-3xl rounded-t-lg border-4 border-blue-300 shadow-lg overflow-hidden">
        {/* Água */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-400 to-blue-300 transition-all duration-1000 ease-out ${
            isOverflowing ? 'rounded-t-lg' : 'rounded-b-lg'
          }`}
          style={{
            height: `${Math.min(percentage, 100)}%`,
            background: isOverflowing
              ? 'linear-gradient(to top, #60a5fa, #3b82f6, #1d4ed8)'
              : 'linear-gradient(to top, #93c5fd, #60a5fa, #3b82f6)'
          }}
        />

        {/* Ondas na água */}
        <div
          className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"
          style={{
            bottom: `${Math.min(percentage - 2, 98)}%`,
            display: percentage > 5 ? 'block' : 'none'
          }}
        />

        {/* Transbordamento */}
        {isOverflowing && (
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-4 bg-blue-400 rounded-full opacity-80 animate-bounce" />
        )}

        {/* Alça do copo */}
        <div className="absolute -right-2 top-4 w-6 h-12 border-4 border-blue-300 rounded-r-full bg-transparent" />
      </div>

      {/* Texto */}
      <div className="mt-4 text-center">
        <p className="text-2xl font-bold text-blue-600">
          {current.toFixed(1)}L
        </p>
        <p className="text-sm text-gray-500">
          de {goal}L
        </p>
        {isOverflowing && (
          <p className="text-sm font-semibold text-blue-600 mt-1">
            🎉 Meta excedida!
          </p>
        )}
      </div>
    </div>
  );
}