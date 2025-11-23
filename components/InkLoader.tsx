import React from 'react';

const InkLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-4">
      <div className="relative w-24 h-24">
        {/* Simulating an ink blot expanding */}
        <div className="absolute inset-0 bg-stone-900 rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-75"></div>
        <div className="absolute inset-2 bg-stone-800 rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-50 animation-delay-300"></div>
        <div className="absolute inset-4 bg-stone-700 rounded-full animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-25 animation-delay-600"></div>
        
        {/* Center brush tip */}
        <div className="absolute inset-0 m-auto w-4 h-4 bg-black rounded-full"></div>
      </div>
      <p className="text-stone-600 font-serif italic tracking-widest animate-pulse">
        揮毫中... (Painting...)
      </p>
    </div>
  );
};

export default InkLoader;